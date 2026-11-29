"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { del } from "@vercel/blob";
import { listingMedia, listings, messages, responses, users } from "@/db/schema";
import {
  createSession,
  destroySession,
  hashPassword,
  requireAdmin,
  requireUser,
  safeRedirectTarget,
  verifyPassword,
} from "@/lib/auth";
import { CATEGORY_MAP } from "@/lib/constants";
import { isValidPhone, normalizePhone } from "@/lib/format";
import { isProvince } from "@/lib/provinces";
import { isDistrict } from "@/lib/districts";
import { parseMediaField } from "@/lib/media";

export type FormState = { error?: string };

const ROLES = new Set(["ihtiyac", "yardimci", "her_ikisi"]);
const TYPES = new Set(["ihtiyac", "bagis"]);
const URGENCIES = new Set(["normal", "acil"]);
const LISTING_STATUS = new Set(["acik", "yolda", "tamamlandi"]);
const RESPONSE_STATUS = new Set(["bekliyor", "kabul", "tamamlandi", "iptal"]);

function text(fd: FormData, key: string): string {
  const value = fd.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function deleteBlobs(urls: string[]): Promise<void> {
  if (!urls.length) return;
  try {
    await del(urls);
  } catch (error) {
    console.error("Blob silinemedi", error);
  }
}

function backPath(fd: FormData, fallback: string): string {
  const raw = text(fd, "path");
  if (raw.startsWith("/") && !raw.startsWith("//")) return raw;
  return fallback;
}

export async function registerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const name = text(fd, "name");
  const phone = normalizePhone(text(fd, "phone"));
  const password = text(fd, "password");
  const role = text(fd, "role");
  const city = text(fd, "city") || "İstanbul";
  const district = text(fd, "district");
  const neighborhood = text(fd, "neighborhood");
  const redirectTo = safeRedirectTarget(fd.get("redirect"));

  if (name.length < 2) return { error: "Lütfen adınızı ve soyadınızı yazın." };
  if (!isValidPhone(phone)) return { error: "Telefon numarası 05XX XXX XX XX biçiminde olmalı." };
  if (password.length < 6) return { error: "Şifre en az 6 karakter olmalı." };
  if (!ROLES.has(role)) return { error: "Lütfen bir hesap türü seçin." };
  if (!isProvince(city)) return { error: "Lütfen listeden geçerli bir il seçin." };
  if (!district) return { error: "Lütfen ilçenizi seçin." };
  if (!isDistrict(city, district)) return { error: "Seçtiğiniz ilçe seçilen ile ait değil." };
  if (neighborhood.length > 120) return { error: "Mahalle adı çok uzun." };

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.phone, phone)).limit(1);
  if (existing.length > 0) {
    return { error: "Bu telefon numarasıyla bir hesap zaten var. Giriş yapmayı deneyin." };
  }

  const inserted = await db
    .insert(users)
    .values({
      name,
      phone,
      passwordHash: hashPassword(password),
      role: role as "ihtiyac" | "yardimci" | "her_ikisi",
      city,
      district,
      neighborhood,
    })
    .returning({ id: users.id });

  const userId = inserted[0]?.id;
  if (!userId) return { error: "Hesap oluşturulamadı, lütfen tekrar deneyin." };

  await createSession(userId);
  redirect(`${redirectTo === "/panel" ? "/panel?hosgeldin=1" : redirectTo}`);
}

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const phone = normalizePhone(text(fd, "phone"));
  const password = text(fd, "password");
  const redirectTo = safeRedirectTarget(fd.get("redirect"));

  if (!isValidPhone(phone) || password.length === 0) {
    return { error: "Telefon numaranızı ve şifrenizi girin." };
  }

  const rows = await db.select().from(users).where(eq(users.phone, phone)).limit(1);
  const user = rows[0];
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Telefon numarası veya şifre hatalı." };
  }

  await createSession(user.id);
  redirect(redirectTo);
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}

export async function createListingAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/ilanlar/yeni");
  const title = text(fd, "title");
  const description = text(fd, "description");
  const category = text(fd, "category");
  const type = text(fd, "type");
  const urgency = text(fd, "urgency");
  const city = text(fd, "city") || user.city;
  const district = text(fd, "district") || user.district;
  const neighborhood = text(fd, "neighborhood") || user.neighborhood;

  if (title.length < 5) return { error: "Başlık en az 5 karakter olmalı." };
  if (description.length < 15) return { error: "Açıklama en az 15 karakter olmalı." };
  if (!CATEGORY_MAP[category]) return { error: "Geçerli bir kategori seçin." };
  if (!TYPES.has(type)) return { error: "İlan türünü seçin." };
  if (!URGENCIES.has(urgency)) return { error: "Aciliyet durumunu seçin." };
  if (!isProvince(city)) return { error: "Lütfen geçerli bir il seçin." };
  if (!district) return { error: "Lütfen ilçe seçin." };
  if (!isDistrict(city, district)) return { error: "Seçtiğiniz ilçe seçilen ile ait değil." };
  if (neighborhood.length > 120) return { error: "Mahalle adı çok uzun." };
  const media = parseMediaField(fd.getAll("media"), user.id);

  const inserted = await db
    .insert(listings)
    .values({
      userId: user.id,
      title,
      description,
      category: category as never,
      type: type as "ihtiyac" | "bagis",
      urgency: urgency as "normal" | "acil",
      city,
      district,
      neighborhood,
    })
    .returning({ id: listings.id });

  const id = inserted[0]?.id;
  if (!id) return { error: "İlan oluşturulamadı, lütfen tekrar deneyin." };

  if (media.length) {
    await db.insert(listingMedia).values(
      media.map((item, position) => ({
        listingId: id,
        kind: item.kind,
        url: item.url,
        pathname: item.pathname,
        position,
      })),
    );
  }

  revalidatePath("/ilanlar");
  revalidatePath("/panel");
  redirect(`/ilanlar/${id}?olustu=1`);
}

export async function respondAction(fd: FormData): Promise<void> {
  const listingId = Number(text(fd, "listingId"));
  const user = await requireUser(`/ilanlar/${listingId}`);
  const message = text(fd, "message").slice(0, 600);

  if (!Number.isFinite(listingId)) redirect("/ilanlar");

  const rows = await db.select().from(listings).where(eq(listings.id, listingId)).limit(1);
  const listing = rows[0];
  if (!listing) redirect("/ilanlar");
  if (listing.userId === user.id) redirect(`/ilanlar/${listingId}?hata=kendi`);

  await db
    .insert(responses)
    .values({ listingId, userId: user.id, message })
    .onConflictDoNothing({ target: [responses.listingId, responses.userId] });

  revalidatePath(`/ilanlar/${listingId}`);
  revalidatePath("/panel");
  redirect(`/ilanlar/${listingId}?yanitlandi=1#iletisim`);
}

export async function updateListingStatusAction(fd: FormData): Promise<void> {
  const listingId = Number(text(fd, "listingId"));
  const status = text(fd, "status");
  const user = await requireUser("/panel");
  if (!Number.isFinite(listingId) || !LISTING_STATUS.has(status)) redirect("/panel");

  const rows = await db.select().from(listings).where(eq(listings.id, listingId)).limit(1);
  const listing = rows[0];
  if (!listing) redirect("/panel");
  if (listing.userId !== user.id && !user.isAdmin) redirect("/panel");

  await db
    .update(listings)
    .set({ status: status as "acik" | "yolda" | "tamamlandi", updatedAt: new Date() })
    .where(eq(listings.id, listingId));

  revalidatePath("/panel");
  revalidatePath("/admin");
  revalidatePath(`/ilanlar/${listingId}`);
  redirect(backPath(fd, "/panel"));
}

export async function updateResponseStatusAction(fd: FormData): Promise<void> {
  const responseId = Number(text(fd, "responseId"));
  const status = text(fd, "status");
  const user = await requireUser("/panel");
  if (!Number.isFinite(responseId) || !RESPONSE_STATUS.has(status)) redirect("/panel");

  const rows = await db
    .select({ response: responses, listing: listings })
    .from(responses)
    .innerJoin(listings, eq(responses.listingId, listings.id))
    .where(eq(responses.id, responseId))
    .limit(1);

  const row = rows[0];
  if (!row) redirect("/panel");
  if (row.listing.userId !== user.id && row.response.userId !== user.id && !user.isAdmin) {
    redirect("/panel");
  }

  await db
    .update(responses)
    .set({ status: status as "bekliyor" | "kabul" | "tamamlandi" | "iptal", updatedAt: new Date() })
    .where(eq(responses.id, responseId));

  if (status === "kabul" && row.listing.status === "acik") {
    await db
      .update(listings)
      .set({ status: "yolda", updatedAt: new Date() })
      .where(eq(listings.id, row.listing.id));
  }
  if (status === "tamamlandi") {
    await db
      .update(listings)
      .set({ status: "tamamlandi", updatedAt: new Date() })
      .where(eq(listings.id, row.listing.id));
  }

  revalidatePath("/panel");
  revalidatePath("/admin");
  revalidatePath(`/ilanlar/${row.listing.id}`);
  revalidatePath(`/mesajlar/${responseId}`);
  redirect(backPath(fd, "/panel"));
}

export async function sendMessageAction(fd: FormData): Promise<void> {
  const responseId = Number(text(fd, "responseId"));
  if (!Number.isFinite(responseId)) redirect("/panel");
  const user = await requireUser(`/mesajlar/${responseId}`);
  const body = text(fd, "body").slice(0, 1000);

  const rows = await db
    .select({ response: responses, listing: listings })
    .from(responses)
    .innerJoin(listings, eq(responses.listingId, listings.id))
    .where(eq(responses.id, responseId))
    .limit(1);

  const row = rows[0];
  if (!row) redirect("/panel");
  if (row.listing.userId !== user.id && row.response.userId !== user.id && !user.isAdmin) {
    redirect("/panel");
  }
  if (body.length === 0) redirect(`/mesajlar/${responseId}`);

  await db.insert(messages).values({ responseId, senderId: user.id, body });
  await db
    .update(messages)
    .set({ readAt: new Date() })
    .where(and(eq(messages.responseId, responseId)));

  revalidatePath(`/mesajlar/${responseId}`);
  revalidatePath("/panel");
  redirect(`/mesajlar/${responseId}#son-mesaj`);
}

export async function adminDeleteListingAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const listingId = Number(text(fd, "listingId"));
  if (Number.isFinite(listingId)) {
    const files = await db
      .select({ url: listingMedia.url })
      .from(listingMedia)
      .where(eq(listingMedia.listingId, listingId));
    await db.delete(listings).where(eq(listings.id, listingId));
    await deleteBlobs(files.map((file) => file.url));
  }
  revalidatePath("/admin");
  revalidatePath("/ilanlar");
  redirect("/admin?sekme=ilanlar");
}

export async function adminDeleteResponseAction(fd: FormData): Promise<void> {
  await requireAdmin();
  const responseId = Number(text(fd, "responseId"));
  if (Number.isFinite(responseId)) {
    await db.delete(responses).where(eq(responses.id, responseId));
  }
  revalidatePath("/admin");
  revalidatePath("/panel");
  redirect("/admin?sekme=yanitlar");
}

export async function adminDeleteUserAction(fd: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = Number(text(fd, "userId"));
  if (Number.isFinite(userId) && userId !== admin.id) {
    const files = await db
      .select({ url: listingMedia.url })
      .from(listingMedia)
      .innerJoin(listings, eq(listingMedia.listingId, listings.id))
      .where(eq(listings.userId, userId));
    await db.delete(users).where(eq(users.id, userId));
    await deleteBlobs(files.map((file) => file.url));
  }
  revalidatePath("/admin");
  redirect("/admin?sekme=kullanicilar");
}

export async function adminToggleAdminAction(fd: FormData): Promise<void> {
  const admin = await requireAdmin();
  const userId = Number(text(fd, "userId"));
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const target = rows[0];
  if (target && target.id !== admin.id) {
    await db.update(users).set({ isAdmin: !target.isAdmin }).where(eq(users.id, target.id));
  }
  revalidatePath("/admin");
  redirect("/admin?sekme=kullanicilar");
}
