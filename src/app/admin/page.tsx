import Link from "next/link";
import type { Metadata } from "next";
import {
  adminDeleteListingAction,
  adminDeleteResponseAction,
  adminDeleteUserAction,
  adminToggleAdminAction,
  updateListingStatusAction,
} from "@/app/actions";
import { ResponseStatusChip, StatusChip, UrgencyChip } from "@/components/badges";
import { SubmitButton } from "@/components/submit-button";
import { requireAdmin } from "@/lib/auth";
import { ADMIN_ACCOUNT } from "@/lib/demo";
import { categoryMeta, roleLabel } from "@/lib/constants";
import { getAdminOverview, type AdminTab } from "@/lib/data";
import {
  avatarColor,
  formatDate,
  formatPhone,
  initials,
  locationLabel,
  maskPhone,
  timeAgo,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yönetim paneli",
  description: "Komşudan yönetici paneli: üyeler, ilanlar, yanıtlar ve mesajlar.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const TABS: { value: AdminTab; label: string; emoji: string }[] = [
  { value: "genel", label: "Genel bakış", emoji: "📊" },
  { value: "kullanicilar", label: "Kullanıcılar", emoji: "👥" },
  { value: "ilanlar", label: "İlanlar", emoji: "🧺" },
  { value: "yanitlar", label: "Yanıtlar", emoji: "🤝" },
  { value: "mesajlar", label: "Mesajlar", emoji: "💬" },
];

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const admin = await requireAdmin();
  const rawTab = single(params.sekme);
  const tab: AdminTab = (TABS.find((item) => item.value === rawTab)?.value ?? "genel") as AdminTab;
  const { stats, latestUsers, latestListings, latestResponses, latestMessages } =
    await getAdminOverview();

  return (
    <div className="page-shell py-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-label">yetkili alan</span>
          <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.5rem)] font-bold text-ink">
            Yönetim paneli
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {admin.name} · yönetici · {formatPhone(admin.phone)} · Tüm üye, ilan ve mesaj
            kayıtlarına erişebilirsin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/ilanlar" className="btn btn-outline">
            Panoyu gör
          </Link>
          <Link href="/panel" className="btn btn-primary">
            Kişisel panelim
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Kullanıcı", value: stats.users, emoji: "👥" },
          { label: "İlan", value: stats.listings, emoji: "🧺" },
          { label: "Açık ilan", value: stats.openListings, emoji: "🟢" },
          { label: "Yanıt", value: stats.responses, emoji: "🤝" },
          { label: "Mesaj", value: stats.messages, emoji: "💬" },
          { label: "Okunmamış", value: stats.unread, emoji: "🔔" },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <p className="text-base" aria-hidden="true">
              {stat.emoji}
            </p>
            <p className="mt-1 font-display text-2xl font-bold leading-none text-forest">
              {stat.value}
            </p>
            <p className="mt-1 text-[0.72rem] font-medium text-ink-soft">{stat.label}</p>
          </div>
        ))}
      </div>

      <nav className="mt-7 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <Link
            key={item.value}
            href={`/admin?sekme=${item.value}`}
            className={`chip border px-3.5 py-2 ${
              tab === item.value
                ? "border-forest bg-forest text-white"
                : "border-black/10 bg-white/70 text-ink-soft hover:border-forest/40"
            }`}
          >
            <span aria-hidden="true">{item.emoji}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {tab === "genel" && (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <section className="card p-5">
            <h2 className="font-display text-xl font-bold text-ink">Son üyeler</h2>
            <ul className="mt-3 space-y-2.5">
              {latestUsers.slice(0, 6).map((user) => (
                <li key={user.id} className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-full text-[0.62rem] font-bold ${avatarColor(user.name)}`}
                    >
                      {initials(user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[0.84rem] font-semibold text-ink">
                        {user.name}
                        {user.isAdmin && (
                          <span className="ml-1.5 chip bg-amber-soft text-[#8a611c]">admin</span>
                        )}
                      </p>
                      <p className="truncate text-[0.7rem] text-ink-soft">
                        {roleLabel(user.role)} · {locationLabel(user.city, user.district)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[0.68rem] text-ink-soft">
                    {timeAgo(user.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="font-display text-xl font-bold text-ink">Son ilanlar</h2>
            <ul className="mt-3 space-y-2.5">
              {latestListings.slice(0, 6).map(({ listing, owner, responseCount }) => (
                <li key={listing.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/ilanlar/${listing.id}`}
                      className="block truncate text-[0.84rem] font-semibold text-ink hover:text-forest"
                    >
                      {listing.title}
                    </Link>
                    <p className="truncate text-[0.7rem] text-ink-soft">
                      {owner.name} · {locationLabel(listing.city, listing.district)} ·{" "}
                      {responseCount} yanıt
                    </p>
                  </div>
                  <StatusChip status={listing.status} />
                </li>
              ))}
            </ul>
          </section>

          <section className="card p-5 lg:col-span-2">
            <h2 className="font-display text-xl font-bold text-ink">Yönetici oturumu</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-black/10 bg-cream/60 p-3">
                <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink-soft">
                  Yönetici telefonu
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-ink">
                  {formatPhone(admin.phone)}
                </p>
              </div>
              <div className="rounded-xl border border-black/10 bg-cream/60 p-3">
                <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink-soft">
                  Yönetici sayısı
                </p>
                <p className="mt-1 text-sm font-bold text-ink">{stats.admins}</p>
              </div>
              <div className="rounded-xl border border-black/10 bg-cream/60 p-3">
                <p className="text-[0.68rem] font-semibold uppercase tracking-wider text-ink-soft">
                  Varsayılan giriş
                </p>
                <p className="mt-1 font-mono text-[0.78rem] font-bold text-ink">
                  {ADMIN_ACCOUNT.phone} / {ADMIN_ACCOUNT.password}
                </p>
              </div>
            </div>
            <p className="mt-3 text-[0.74rem] leading-relaxed text-ink-soft">
              Yönetici erişimi <code className="rounded bg-cream-deep px-1">users.is_admin</code>{" "}
              alanıyla verilir. Aşağıdaki “Kullanıcılar” sekmesinden başka bir komşuya yönetici
              yetkisi verip alabilirsin.
            </p>
          </section>
        </div>
      )}

      {tab === "kullanicilar" && (
        <section className="card mt-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 p-4">
            <h2 className="font-display text-xl font-bold text-ink">Kullanıcılar</h2>
            <span className="chip bg-cream-deep text-ink-soft">{latestUsers.length} kayıt</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-[0.82rem]">
              <thead className="bg-cream/70 text-[0.7rem] uppercase tracking-wider text-ink-soft">
                <tr>
                  <th className="px-4 py-2.5">Üye</th>
                  <th className="px-4 py-2.5">Telefon</th>
                  <th className="px-4 py-2.5">Rol</th>
                  <th className="px-4 py-2.5">Konum</th>
                  <th className="px-4 py-2.5">Kayıt</th>
                  <th className="px-4 py-2.5">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {latestUsers.map((user) => (
                  <tr key={user.id} className="border-t border-black/5">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`grid h-7 w-7 place-items-center rounded-full text-[0.6rem] font-bold ${avatarColor(user.name)}`}
                        >
                          {initials(user.name)}
                        </span>
                        <span className="font-semibold text-ink">{user.name}</span>
                        {user.isAdmin && (
                          <span className="chip bg-amber-soft text-[#8a611c]">admin</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[0.76rem]">
                      {formatPhone(user.phone)}
                    </td>
                    <td className="px-4 py-2.5 text-ink-soft">{roleLabel(user.role)}</td>
                    <td className="px-4 py-2.5 text-ink-soft">
                      {locationLabel(user.city, user.district)}
                    </td>
                    <td className="px-4 py-2.5 text-ink-soft">{formatDate(user.createdAt)}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1.5">
                        <form action={adminToggleAdminAction}>
                          <input type="hidden" name="userId" value={user.id} />
                          <SubmitButton
                            label={user.isAdmin ? "Yetkiyi al" : "Yönetici yap"}
                            pendingLabel="..."
                            className="btn btn-outline btn-sm"
                          />
                        </form>
                        {user.id !== admin.id && (
                          <form action={adminDeleteUserAction}>
                            <input type="hidden" name="userId" value={user.id} />
                            <SubmitButton
                              label="Sil"
                              pendingLabel="..."
                              className="btn btn-sm bg-[#fdece7] text-clay"
                            />
                          </form>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "ilanlar" && (
        <section className="card mt-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 p-4">
            <h2 className="font-display text-xl font-bold text-ink">İlanlar</h2>
            <span className="chip bg-cream-deep text-ink-soft">{latestListings.length} kayıt</span>
          </div>
          <ul className="divide-y divide-black/5">
            {latestListings.map(({ listing, owner, responseCount }) => (
              <li key={listing.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <StatusChip status={listing.status} />
                      <UrgencyChip urgency={listing.urgency} />
                      <span className="chip bg-cream-deep text-ink-soft">
                        {categoryMeta(listing.category).emoji}{" "}
                        {categoryMeta(listing.category).short}
                      </span>
                      <span className="chip bg-mint text-forest">{responseCount} yanıt</span>
                    </div>
                    <Link
                      href={`/ilanlar/${listing.id}`}
                      className="mt-1 block text-[0.92rem] font-bold text-ink hover:text-forest"
                    >
                      {listing.title}
                    </Link>
                    <p className="text-[0.72rem] text-ink-soft">
                      {owner.name} · {locationLabel(listing.city, listing.district)}
                      {listing.neighborhood ? ` · ${listing.neighborhood}` : ""} ·{" "}
                      {formatDate(listing.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["acik", "yolda", "tamamlandi"].map((status) => (
                      <form key={status} action={updateListingStatusAction}>
                        <input type="hidden" name="listingId" value={listing.id} />
                        <input type="hidden" name="status" value={status} />
                        <input type="hidden" name="path" value="/admin?sekme=ilanlar" />
                        <SubmitButton
                          label={
                            status === "acik" ? "Açık" : status === "yolda" ? "Yolda" : "Tamam"
                          }
                          pendingLabel="..."
                          className={`btn btn-sm ${
                            listing.status === status ? "btn-primary" : "btn-outline"
                          }`}
                        />
                      </form>
                    ))}
                    <form action={adminDeleteListingAction}>
                      <input type="hidden" name="listingId" value={listing.id} />
                      <SubmitButton
                        label="İlanı sil"
                        pendingLabel="..."
                        className="btn btn-sm bg-[#fdece7] text-clay"
                      />
                    </form>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "yanitlar" && (
        <section className="card mt-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 p-4">
            <h2 className="font-display text-xl font-bold text-ink">Yardım yanıtları</h2>
            <span className="chip bg-cream-deep text-ink-soft">{latestResponses.length} kayıt</span>
          </div>
          <ul className="divide-y divide-black/5">
            {latestResponses.map(({ response, listing, responder, owner }) => (
              <li key={response.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ResponseStatusChip status={response.status} />
                      <span className="chip bg-cream-deep text-ink-soft">
                        {timeAgo(response.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[0.88rem] font-bold text-ink">
                      {responder.name} → {owner.name}
                    </p>
                    <Link
                      href={`/ilanlar/${listing.id}`}
                      className="text-[0.76rem] font-semibold text-forest hover:underline"
                    >
                      {listing.title}
                    </Link>
                    {response.message && (
                      <p className="mt-1.5 rounded-xl bg-cream/70 p-2.5 text-[0.78rem] leading-relaxed text-ink">
                        “{response.message}”
                      </p>
                    )}
                    <p className="mt-1.5 font-mono text-[0.7rem] text-ink-soft">
                      Yanıtlayan: {formatPhone(responder.phone)} · İlan sahibi:{" "}
                      {formatPhone(owner.phone)}
                    </p>
                  </div>
                  <form action={adminDeleteResponseAction}>
                    <input type="hidden" name="responseId" value={response.id} />
                    <SubmitButton
                      label="Yanıtı sil"
                      pendingLabel="..."
                      className="btn btn-sm bg-[#fdece7] text-clay"
                    />
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "mesajlar" && (
        <section className="card mt-5 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 p-4">
            <h2 className="font-display text-xl font-bold text-ink">Son mesajlar</h2>
            <span className="chip bg-cream-deep text-ink-soft">{latestMessages.length} kayıt</span>
          </div>
          <p className="border-b border-black/5 bg-amber-soft/50 px-4 py-2.5 text-[0.74rem] text-[#7b5613]">
            ⚠️ Mesaj içerikleri yalnızca güvenlik ve şikâyet incelemesi için görüntülenir; üyelerin
            özel yazışmalarına müdahale edilmemelidir.
          </p>
          <ul className="divide-y divide-black/5">
            {latestMessages.map(({ message, sender }) => (
              <li key={message.id} className="flex flex-wrap items-start justify-between gap-2 p-4">
                <div className="min-w-0">
                  <p className="text-[0.8rem] font-bold text-ink">
                    {sender.name}{" "}
                    <span className="font-mono text-[0.68rem] font-normal text-ink-soft">
                      {maskPhone(sender.phone)}
                    </span>
                  </p>
                  <p className="mt-1 line-clamp-2 text-[0.8rem] leading-relaxed text-ink-soft">
                    {message.body}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!message.readAt && <span className="chip bg-mint text-forest">okunmamış</span>}
                  <span className="chip bg-cream-deep text-ink-soft">
                    {timeAgo(message.createdAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
