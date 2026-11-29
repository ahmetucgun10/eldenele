import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { updateResponseStatusAction } from "@/app/actions";
import { ResponseStatusChip, StatusChip } from "@/components/badges";
import { ChatComposer } from "@/components/chat-composer";
import { CopyPhoneButton } from "@/components/copy-phone-button";
import { SubmitButton } from "@/components/submit-button";
import { requireUser } from "@/lib/auth";
import { roleLabel } from "@/lib/constants";
import { getConversation } from "@/lib/data";
import {
  avatarColor,
  formatClock,
  formatDate,
  formatPhone,
  initials,
  locationLabel,
  maskPhone,
  phoneHref,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mesajlar",
  description: "Komşunla portal üzerinden yazış, buluşma detaylarını konuş.",
};

type PageProps = { params: Promise<{ id: string }> };

export default async function ConversationPage({ params }: PageProps) {
  const { id } = await params;
  const responseId = Number(id);
  if (!Number.isFinite(responseId)) notFound();

  const user = await requireUser(`/mesajlar/${id}`);
  const conversation = await getConversation(responseId, user.id);
  if (!conversation) notFound();

  const { listing, needOwner, responder, isOwner, messages, response } = conversation;
  const other = isOwner ? responder : needOwner;
  const path = `/mesajlar/${responseId}`;

  return (
    <div className="page-shell py-8 md:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-soft">
        <Link href="/panel" className="hover:text-forest">
          Panelim
        </Link>
        <span aria-hidden="true">/</span>
        <span>Mesajlar</span>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink">#{listing.id.toString().padStart(4, "0")}</span>
      </nav>

      <div className="mt-4 grid gap-5 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <section className="card flex min-h-[520px] flex-col overflow-hidden">
          <div className="border-b border-black/10 bg-white/70 p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-11 w-11 place-items-center rounded-2xl text-xs font-bold ${avatarColor(other.name)}`}
                >
                  {initials(other.name)}
                </span>
                <div>
                  <p className="font-bold text-ink">{other.name}</p>
                  <p className="text-[0.74rem] text-ink-soft">
                    {roleLabel(other.role)} · {locationLabel(other.city, other.district)}
                  </p>
                </div>
              </div>
              <a href={phoneHref(other.phone)} className="btn btn-primary btn-sm">
                📞 {formatPhone(other.phone)}
              </a>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-xl bg-cream/70 px-3 py-2">
              <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-ink-soft">
                İlan
              </span>
              <Link
                href={`/ilanlar/${listing.id}`}
                className="truncate text-[0.78rem] font-bold text-forest hover:underline"
              >
                {listing.title}
              </Link>
              <StatusChip status={listing.status} />
              <ResponseStatusChip status={response.status} />
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-cream/30 p-4 md:p-5">
            <p className="mx-auto max-w-sm rounded-xl bg-white/70 px-3 py-2 text-center text-[0.7rem] leading-relaxed text-ink-soft">
              🔒 Bu konuşma yalnızca ilan sahibi ve yanıt veren komşu arasındadır. Telefon
              numaraları karşılıklı olarak açıktır.
            </p>

            {messages.length === 0 && (
              <div className="rounded-2xl border border-dashed border-black/15 bg-white/60 p-5 text-center">
                <p className="text-2xl" aria-hidden="true">
                  💬
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">İlk mesajı sen yaz</p>
                <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-soft">
                  Buluşma saatini, teslim şeklini ya da ihtiyacın detayını buradan konuşabilirsin.
                </p>
              </div>
            )}

            {messages.map((message) => {
              const mine = message.senderId === user.id;
              return (
                <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.85rem] leading-relaxed shadow-sm ${
                      mine
                        ? "rounded-br-md bg-forest text-white"
                        : "rounded-bl-md border border-black/10 bg-white text-ink"
                    }`}
                  >
                    <p className="whitespace-pre-line">{message.body}</p>
                    <p
                      className={`mt-1 text-right text-[0.62rem] ${mine ? "text-white/60" : "text-ink-soft"}`}
                    >
                      {formatDate(message.createdAt)} · {formatClock(message.createdAt)}
                      {mine ? " · sen" : ""}
                    </p>
                  </div>
                </div>
              );
            })}
            <div id="son-mesaj" />
          </div>

          <div className="border-t border-black/10 bg-white/70 p-4 md:p-5">
            <ChatComposer responseId={responseId} />
          </div>
        </section>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <p className="section-label">iletişim bilgileri</p>
            <h2 className="mt-1.5 font-display text-lg font-bold text-ink">
              {isOwner ? "Yanıt veren komşu" : "İlan sahibi komşu"}
            </h2>
            <div className="mt-3 space-y-2 rounded-2xl border border-black/10 bg-cream/60 p-3.5 text-[0.82rem]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">Ad soyad</span>
                <span className="font-semibold text-ink">{other.name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">Telefon</span>
                <a href={phoneHref(other.phone)} className="font-mono font-bold text-forest">
                  {formatPhone(other.phone)}
                </a>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">Konum</span>
                <span className="text-right font-semibold text-ink">
                  {locationLabel(other.city, other.district)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-soft">Rol</span>
                <span className="font-semibold text-ink">{roleLabel(other.role)}</span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={phoneHref(other.phone)} className="btn btn-primary btn-sm">
                📞 Ara
              </a>
              <CopyPhoneButton phone={formatPhone(other.phone)} />
            </div>
            <p className="mt-3 text-[0.7rem] leading-relaxed text-ink-soft">
              Senin numaran ({maskPhone(user.phone)} olarak maskelenir) yalnızca bu ilan için
              yanıt veren komşunla paylaşılır. Topluluk kurallarına uygun, saygılı yazışmalar
              yapalım.
            </p>
          </div>

          <div className="card p-5">
            <p className="section-label">yardım durumu</p>
            <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink-soft">
              Yardım teslim edildiğinde durumu güncelle; ilan sahibinin panosu ve ilan sayfası
              buna göre güncellenir.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                { value: "kabul", label: "Kabul edildi" },
                { value: "tamamlandi", label: "Teslim edildi" },
                { value: "iptal", label: "Vazgeçildi" },
              ].map((option) => (
                <form key={option.value} action={updateResponseStatusAction}>
                  <input type="hidden" name="responseId" value={responseId} />
                  <input type="hidden" name="status" value={option.value} />
                  <input type="hidden" name="path" value={path} />
                  <SubmitButton
                    label={option.label}
                    pendingLabel="..."
                    className={`btn btn-sm ${
                      response.status === option.value ? "btn-primary" : "btn-outline"
                    }`}
                  />
                </form>
              ))}
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-forest/15 bg-forest p-5 text-white">
            <h2 className="font-display text-lg font-bold">Güvenli buluşma</h2>
            <ul className="mt-2 space-y-1.5 text-[0.78rem] leading-relaxed text-white/85">
              <li>• Gündüz saatlerini ve kalabalık noktaları seç.</li>
              <li>• Kapıda nakit, kart ya da şifre paylaşma.</li>
              <li>• Teslimatı komşunun kapısında değil, ortak alanda yap.</li>
            </ul>
            <Link href="/panel" className="btn btn-amber btn-sm mt-3">
              Panele dön
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
