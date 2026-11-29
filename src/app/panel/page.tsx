import Link from "next/link";
import type { Metadata } from "next";
import {
  updateListingStatusAction,
  updateResponseStatusAction,
} from "@/app/actions";
import { CategoryIcon } from "@/components/category-visual";
import { ResponseStatusChip, StatusChip, UrgencyChip } from "@/components/badges";
import { SubmitButton } from "@/components/submit-button";
import { requireUser } from "@/lib/auth";
import { roleLabel } from "@/lib/constants";
import { getDashboardData } from "@/lib/data";
import {
  avatarColor,
  firstName,
  formatDate,
  formatPhone,
  initials,
  locationLabel,
  phoneHref,
  timeAgo,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panelim",
  description: "İlanlarını, gelen yardım yanıtlarını ve komşu mesajlarını tek yerden yönet.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const user = await requireUser("/panel");
  const { myListings, incoming, outgoing, summary } = await getDashboardData(user.id);

  return (
    <div className="page-shell py-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-label">komşu paneli</span>
          <h1 className="mt-2 font-display text-[clamp(1.8rem,4vw,2.5rem)] font-bold text-ink">
            Merhaba {firstName(user.name)} 👋
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {roleLabel(user.role)} · {locationLabel(user.city, user.district)}
            {user.neighborhood ? ` · ${user.neighborhood}` : ""} · 📞 {formatPhone(user.phone)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/ilanlar/yeni" className="btn btn-primary">
            ＋ Yeni ilan
          </Link>
          <Link href="/ilanlar" className="btn btn-outline">
            Açık ilanlar
          </Link>
        </div>
      </div>

      {single(params.hosgeldin) === "1" && (
        <div className="mt-5 rounded-2xl border border-forest/25 bg-mint px-4 py-3 text-sm font-medium text-forest">
          🎉 Hoş geldin {firstName(user.name)}! İlk adım olarak bir ilan oluşturabilir ya da
          komşularının ilanlarına yanıt verebilirsin.
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Açık ilanım", value: summary.myOpen, emoji: "🧺", href: "#ilanlarim" },
          { label: "Bekleyen yanıt", value: summary.incomingPending, emoji: "📨", href: "#gelen" },
          { label: "Yanıtladığım ilan", value: summary.myResponses, emoji: "🤝", href: "#yanitlarim" },
          { label: "Okunmamış mesaj", value: summary.unread, emoji: "💬", href: "#gelen" },
        ].map((stat) => (
          <a
            key={stat.label}
            href={stat.href}
            className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-forest/30"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-lg" aria-hidden="true">
              {stat.emoji}
            </span>
            <div>
              <p className="font-display text-2xl font-bold leading-none text-forest">{stat.value}</p>
              <p className="mt-1 text-[0.74rem] font-medium text-ink-soft">{stat.label}</p>
            </div>
          </a>
        ))}
      </div>

      <nav className="mt-7 flex flex-wrap gap-2">
        {[
          { href: "#ilanlarim", label: "İlanlarım" },
          { href: "#gelen", label: "İlanlarıma gelen yanıtlar" },
          { href: "#yanitlarim", label: "Yanıtladığım ilanlar" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="chip border border-black/10 bg-white/70 px-3.5 py-2 text-ink-soft transition hover:border-forest/40 hover:text-forest"
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
        <section id="ilanlarim" className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">İlanlarım</h2>
            <span className="chip bg-cream-deep text-ink-soft">{myListings.length} ilan</span>
          </div>

          {myListings.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-cream/60 p-5 text-center">
              <p className="text-2xl" aria-hidden="true">
                📝
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">Henüz ilanın yok</p>
              <p className="mt-1 text-[0.78rem] text-ink-soft">
                Bir poşet meyve, fırından ekmek ya da bir mont ihtiyacını paylaş.
              </p>
              <Link href="/ilanlar/yeni" className="btn btn-primary btn-sm mt-3">
                İlk ilanımı oluştur
              </Link>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {myListings.map(({ listing, responseCount }) => (
                <li key={listing.id} className="rounded-2xl border border-black/10 bg-white/70 p-3.5">
                  <div className="flex items-start gap-3">
                    <CategoryIcon slug={listing.category} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusChip status={listing.status} />
                        <UrgencyChip urgency={listing.urgency} />
                      </div>
                      <Link
                        href={`/ilanlar/${listing.id}`}
                        className="mt-1 block truncate text-[0.9rem] font-bold text-ink hover:text-forest"
                      >
                        {listing.title}
                      </Link>
                      <p className="text-[0.72rem] text-ink-soft">
                        {locationLabel(listing.city, listing.district)} · {timeAgo(listing.createdAt)} ·{" "}
                        <strong className="text-forest">{responseCount} yanıt</strong>
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <Link href={`/ilanlar/${listing.id}`} className="btn btn-outline btn-sm">
                          Görüntüle
                        </Link>
                        {[
                          { value: "yolda", label: "Yolda" },
                          { value: "tamamlandi", label: "Tamamlandı" },
                          { value: "acik", label: "Yeniden aç" },
                        ].map((option) => (
                          <form key={option.value} action={updateListingStatusAction}>
                            <input type="hidden" name="listingId" value={listing.id} />
                            <input type="hidden" name="status" value={option.value} />
                            <input type="hidden" name="path" value="/panel" />
                            <SubmitButton
                              label={option.label}
                              pendingLabel="..."
                              className={`btn btn-sm ${
                                listing.status === option.value ? "btn-primary" : "btn-ghost"
                              }`}
                            />
                          </form>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="gelen" className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">İlanlarıma gelen yanıtlar</h2>
            <span className="chip bg-cream-deep text-ink-soft">{incoming.length} yanıt</span>
          </div>
          <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-soft">
            Yanıt veren komşuların telefon numaraları senin için açıktır. Portal üzerinden
            yazışarak buluşma detayını konuşabilirsin.
          </p>

          {incoming.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-cream/60 p-5 text-center">
              <p className="text-2xl" aria-hidden="true">
                📨
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">Henüz yanıt gelmedi</p>
              <p className="mt-1 text-[0.78rem] text-ink-soft">
                İlanların panoda görünüyor. Yanıt geldiğinde burada telefon numarasıyla birlikte
                listelenir.
              </p>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {incoming.map(({ response, listing, responder, unread }) => (
                <li key={response.id} className="rounded-2xl border border-black/10 bg-white/70 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[0.66rem] font-bold ${avatarColor(responder.name)}`}
                      >
                        {initials(responder.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[0.86rem] font-bold text-ink">{responder.name}</p>
                        <p className="truncate text-[0.7rem] text-ink-soft">
                          {locationLabel(responder.city, responder.district)} ·{" "}
                          {timeAgo(response.createdAt)}
                        </p>
                      </div>
                    </div>
                    <ResponseStatusChip status={response.status} />
                  </div>

                  <Link
                    href={`/ilanlar/${listing.id}`}
                    className="mt-2 block truncate text-[0.76rem] font-semibold text-forest hover:underline"
                  >
                    İlan: {listing.title}
                  </Link>

                  {response.message && (
                    <p className="mt-2 rounded-xl bg-cream/80 p-2.5 text-[0.8rem] leading-relaxed text-ink">
                      “{response.message}”
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <a href={phoneHref(responder.phone)} className="btn btn-primary btn-sm">
                      📞 {formatPhone(responder.phone)}
                    </a>
                    <Link href={`/mesajlar/${response.id}`} className="btn btn-outline btn-sm">
                      💬 Yazış
                      {unread > 0 && (
                        <span className="ml-1 rounded-full bg-clay px-1.5 text-[0.62rem] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </Link>
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {[
                      { value: "kabul", label: "Kabul et" },
                      { value: "tamamlandi", label: "Teslim edildi" },
                      { value: "iptal", label: "Vazgeç" },
                    ].map((option) => (
                      <form key={option.value} action={updateResponseStatusAction}>
                        <input type="hidden" name="responseId" value={response.id} />
                        <input type="hidden" name="status" value={option.value} />
                        <input type="hidden" name="path" value="/panel" />
                        <SubmitButton
                          label={option.label}
                          pendingLabel="..."
                          className={`btn btn-sm ${
                            response.status === option.value ? "btn-primary" : "btn-ghost"
                          }`}
                        />
                      </form>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="yanitlarim" className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">Yardım için yanıtladıklarım</h2>
            <span className="chip bg-cream-deep text-ink-soft">{outgoing.length} ilan</span>
          </div>
          <p className="mt-1 text-[0.76rem] leading-relaxed text-ink-soft">
            Yanıt verdiğin ilanların sahiplerinin telefon numaraları burada açıktır. Yardımı
            tamamladığında ilan sahibi ya da sen durumu güncelleyebilirsin.
          </p>

          {outgoing.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-black/15 bg-cream/60 p-5 text-center">
              <p className="text-2xl" aria-hidden="true">
                🤝
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">Henüz bir ilanı yanıtlamadın</p>
              <p className="mt-1 text-[0.78rem] text-ink-soft">
                Açık ilanlara göz at; bir poşet meyve ya da bir çift ayakkabıyla başlayabilirsin.
              </p>
              <Link href="/ilanlar" className="btn btn-primary btn-sm mt-3">
                Açık ilanları gör
              </Link>
            </div>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {outgoing.map(({ response, listing, owner, unread }) => (
                <li key={response.id} className="rounded-2xl border border-black/10 bg-white/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CategoryIcon slug={listing.category} />
                      <div className="min-w-0">
                        <Link
                          href={`/ilanlar/${listing.id}`}
                          className="block truncate text-[0.86rem] font-bold text-ink hover:text-forest"
                        >
                          {listing.title}
                        </Link>
                        <p className="truncate text-[0.7rem] text-ink-soft">
                          {owner.name} · {locationLabel(owner.city, owner.district)}
                        </p>
                      </div>
                    </div>
                    <ResponseStatusChip status={response.status} />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <a href={phoneHref(owner.phone)} className="btn btn-primary btn-sm">
                      📞 {formatPhone(owner.phone)}
                    </a>
                    <Link href={`/mesajlar/${response.id}`} className="btn btn-outline btn-sm">
                      💬 Yazış
                      {unread > 0 && (
                        <span className="ml-1 rounded-full bg-clay px-1.5 text-[0.62rem] font-bold text-white">
                          {unread}
                        </span>
                      )}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-6 rounded-2xl border border-black/10 bg-white/60 p-4 text-[0.76rem] leading-relaxed text-ink-soft">
        <strong className="text-ink">Hesap bilgileri:</strong> {user.name} · {roleLabel(user.role)} ·{" "}
        {formatPhone(user.phone)} · Üyelik: {formatDate(user.createdAt)}. Telefon numaran yalnızca
        yanıt verdiğin ilan sahipleri ve ilanlarına yanıt veren komşular tarafından görülebilir.
      </div>
    </div>
  );
}
