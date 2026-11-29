import Link from "next/link";
import { notFound } from "next/navigation";
import {
  respondAction,
  updateListingStatusAction,
  updateResponseStatusAction,
} from "@/app/actions";
import { CategoryChip, ResponseStatusChip, StatusChip, TypeChip, UrgencyChip } from "@/components/badges";
import { CategoryVisual } from "@/components/category-visual";
import { CopyPhoneButton } from "@/components/copy-phone-button";
import { ListingGallery } from "@/components/listing-gallery";
import { SubmitButton } from "@/components/submit-button";
import { getCurrentUser } from "@/lib/auth";
import { categoryMeta, roleLabel } from "@/lib/constants";
import { getListingDetail } from "@/lib/data";
import {
  avatarColor,
  firstName,
  formatDate,
  formatPhone,
  initials,
  locationLabel,
  maskPhone,
  phoneHref,
  timeAgo,
} from "@/lib/format";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ListingDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const listingId = Number(id);
  if (!Number.isFinite(listingId)) notFound();

  const user = await getCurrentUser();
  const detail = await getListingDetail(listingId, user?.id);
  if (!detail) notFound();

  const { listing, owner, responses: listingResponses, myResponse, isOwner, media } = detail;
  const meta = categoryMeta(listing.category);
  const contactUnlocked = isOwner || Boolean(myResponse);
  const path = `/ilanlar/${listing.id}`;
  const flag = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

  return (
    <div className="page-shell py-6 md:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-soft">
        <Link href="/" className="hover:text-forest">
          Ana sayfa
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/ilanlar" className="hover:text-forest">
          İlanlar
        </Link>
        <span aria-hidden="true">/</span>
        <Link href={`/ilanlar?kategori=${listing.category}`} className="hover:text-forest">
          {meta.label}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate text-ink">{listing.title}</span>
      </nav>

      {flag(query.olustu) && (
        <div className="mt-4 rounded-2xl border border-forest/25 bg-mint px-4 py-3 text-sm font-medium text-forest">
          🎉 İlanın yayında! Komşular yanıt verdiğinde panelinden ve bu sayfadan görebilirsin.
        </div>
      )}
      {flag(query.yanitlandi) && (
        <div className="mt-4 rounded-2xl border border-forest/25 bg-mint px-4 py-3 text-sm font-medium text-forest">
          🤝 Yanıtın ilan sahibine iletildi. İletişim bilgileri aşağıda senin için açıldı.
        </div>
      )}
      {flag(query.hata) === "kendi" && (
        <div className="mt-4 rounded-2xl border border-clay/25 bg-[#fdece7] px-4 py-3 text-sm font-medium text-clay">
          Kendi ilanına yanıt veremezsin. Komşuların ilanlarına göz atabilirsin.
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-5">
          <article className="card overflow-hidden">
            {media.length > 0 ? (
              <ListingGallery
                title={listing.title}
                items={media.map((item) => ({ id: item.id, kind: item.kind, url: item.url }))}
              />
            ) : (
              <CategoryVisual slug={listing.category} className="h-40 md:h-48" />
            )}
            <div className="p-5 md:p-7">
              <div className="flex flex-wrap items-center gap-1.5">
                <TypeChip type={listing.type} />
                <CategoryChip slug={listing.category} />
                <UrgencyChip urgency={listing.urgency} />
                <StatusChip status={listing.status} />
              </div>
              <h1 className="mt-3 text-[clamp(1.6rem,3.6vw,2.3rem)] font-bold leading-tight text-ink">
                {listing.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8rem] text-ink-soft">
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true">📍</span>
                  {locationLabel(listing.city, listing.district)}
                  {listing.neighborhood ? ` · ${listing.neighborhood}` : ""}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true">🕒</span>
                  {timeAgo(listing.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span aria-hidden="true">🤝</span>
                  {listingResponses.length} yanıt
                </span>
              </div>

              <div className="mt-5 whitespace-pre-line rounded-2xl border border-black/10 bg-cream/60 p-4 text-[0.94rem] leading-relaxed text-ink">
                {listing.description}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-[0.72rem] text-ink-soft">
                <span className="chip bg-cream-deep text-ink-soft">
                  İlan no: #{listing.id.toString().padStart(4, "0")}
                </span>
                <span className="chip bg-cream-deep text-ink-soft">
                  Yayın: {formatDate(listing.createdAt)}
                </span>
                <span className="chip bg-cream-deep text-ink-soft">Miktar: 1 {meta.unit}</span>
              </div>
            </div>
          </article>

          <section id="iletisim" className="card p-5 md:p-6">
            <h2 className="font-display text-xl font-bold text-ink">İletişim &amp; yanıt</h2>

            {!user && (
              <div className="mt-3 rounded-2xl border border-amber/40 bg-amber-soft/70 p-4">
                <p className="text-sm font-semibold text-[#7b5613]">
                  Telefon bilgisini görmek ve yanıt vermek için giriş yap
                </p>
                <p className="mt-1 text-[0.82rem] leading-relaxed text-[#7b5613]/90">
                  Komşudan’da iletişim bilgileri herkese açık değildir. Yanıt verdiğinde ilan
                  sahibinin numarası senin için görünür olur.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/giris?redirect=${encodeURIComponent(path)}`} className="btn btn-primary btn-sm">
                    Giriş yap
                  </Link>
                  <Link href={`/kayit?redirect=${encodeURIComponent(path)}`} className="btn btn-outline btn-sm">
                    Ücretsiz kayıt ol
                  </Link>
                </div>
              </div>
            )}

            {user && isOwner && (
              <div className="mt-3 space-y-3">
                <div className="rounded-2xl border border-black/10 bg-cream/60 p-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-wider text-ink-soft">
                    İlan sahibi sensin · ilanındaki iletişim numarası
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-ink">
                    {formatPhone(owner.phone)}
                  </p>
                  <p className="mt-1 text-[0.76rem] text-ink-soft">
                    Bu numara, ilanına yanıt veren yardımseverlere otomatik olarak gösterilir.
                  </p>
                </div>
                <div className="rounded-2xl border border-black/10 bg-white/70 p-4">
                  <p className="text-sm font-bold text-ink">İlan durumu</p>
                  <p className="mt-0.5 text-[0.78rem] text-ink-soft">
                    Yardım sürecini buradan güncelleyebilirsin.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { value: "acik", label: "Yardım bekliyor" },
                      { value: "yolda", label: "Yardım yolda" },
                      { value: "tamamlandi", label: "Tamamlandı" },
                    ].map((option) => (
                      <form key={option.value} action={updateListingStatusAction}>
                        <input type="hidden" name="listingId" value={listing.id} />
                        <input type="hidden" name="status" value={option.value} />
                        <input type="hidden" name="path" value={path} />
                        <SubmitButton
                          label={option.label}
                          pendingLabel="..."
                          className={`btn btn-sm ${
                            listing.status === option.value ? "btn-primary" : "btn-outline"
                          }`}
                        />
                      </form>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {user && !isOwner && !myResponse && (
              <form action={respondAction} className="mt-3 space-y-3">
                <input type="hidden" name="listingId" value={listing.id} />
                <div className="rounded-2xl border border-black/10 bg-cream/60 p-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-wider text-ink-soft">
                    İlan sahibinin telefonu
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-display text-lg font-bold tracking-wide text-ink-soft">
                    <span aria-hidden="true">🔒</span> {maskPhone(owner.phone)}
                  </p>
                  <p className="mt-1 text-[0.76rem] text-ink-soft">
                    Yanıt verdiğinde numara açılır: {firstName(owner.name)} ile doğrudan
                    telefonlaşabilir, portal üzerinden yazışabilirsin.
                  </p>
                </div>
                <div>
                  <label htmlFor="message" className="field-label">
                    Komşuna kısa bir not (isteğe bağlı)
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={3}
                    className="input"
                    placeholder="Merhaba, yarın sabah fırından ekmeği ben getirebilirim. Uygun mudur?"
                  />
                </div>
                <p className="text-[0.72rem] leading-relaxed text-ink-soft">
                  Yanıt vererek telefon numaranın ilan sahibiyle paylaşılmasını kabul etmiş olursun.
                  Numaran yalnızca bu ilan için görünür.
                </p>
                <SubmitButton
                  label={`🤝 ${firstName(owner.name)}’e yardım etmek istiyorum`}
                  pendingLabel="Yanıt gönderiliyor..."
                  className="btn btn-primary w-full"
                />
              </form>
            )}

            {user && !isOwner && myResponse && (
              <div className="mt-3 space-y-3">
                <div className="rounded-2xl border border-forest/25 bg-mint/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-wider text-forest">
                      Yanıtın iletildi · iletişim açık
                    </p>
                    <ResponseStatusChip status={myResponse.status} />
                  </div>
                  <p className="mt-2 font-display text-xl font-bold text-ink">
                    {formatPhone(owner.phone)}
                  </p>
                  <p className="mt-1 text-[0.78rem] text-ink-soft">
                    {owner.name} · {locationLabel(owner.city, owner.district)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={phoneHref(owner.phone)} className="btn btn-primary btn-sm">
                      📞 Hemen ara
                    </a>
                    <CopyPhoneButton phone={formatPhone(owner.phone)} />
                    <Link href={`/mesajlar/${myResponse.id}`} className="btn btn-outline btn-sm">
                      💬 Mesaj gönder
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <span
                className={`grid h-12 w-12 place-items-center rounded-2xl text-sm font-bold ${avatarColor(owner.name)}`}
              >
                {initials(owner.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-bold text-ink">{owner.name}</p>
                <p className="text-[0.75rem] text-ink-soft">{roleLabel(owner.role)}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-[0.8rem]">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-soft">Mahalle</dt>
                <dd className="text-right font-semibold text-ink">
                  {locationLabel(owner.city, owner.district)}
                </dd>
              </div>
              {owner.neighborhood && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-ink-soft">Semt</dt>
                  <dd className="text-right font-semibold text-ink">{owner.neighborhood}</dd>
                </div>
              )}
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-soft">Telefon</dt>
                <dd className="text-right font-mono font-semibold text-ink">
                  {contactUnlocked ? formatPhone(owner.phone) : maskPhone(owner.phone)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-soft">Üyelik</dt>
                <dd className="text-right font-semibold text-ink">{formatDate(owner.createdAt)}</dd>
              </div>
            </dl>
            {!contactUnlocked && (
              <p className="mt-3 rounded-xl bg-cream-deep/70 px-3 py-2 text-[0.72rem] leading-relaxed text-ink-soft">
                🔒 Numara, ilanı yanıtladığında görünür olur. Bu, hem ihtiyaç sahibini hem de
                yardımseveri korur.
              </p>
            )}
          </div>

          <div className="rounded-[1.5rem] border border-forest/15 bg-forest p-5 text-white">
            <h2 className="font-display text-lg font-bold">Güvenli dayanışma için</h2>
            <ul className="mt-2 space-y-1.5 text-[0.78rem] leading-relaxed text-white/85">
              <li>• Buluşmaları gündüz ve kalabalık noktalarda yap.</li>
              <li>• Kapıda para ya da kart bilgisi paylaşma.</li>
              <li>• Teslimattan sonra ilanı “tamamlandı” olarak işaretle.</li>
            </ul>
            <Link href="/nasil-calisir#guvenlik" className="btn btn-amber btn-sm mt-3">
              Güvenlik rehberi
            </Link>
          </div>

          <div className="card p-5">
            <p className="section-label">listede daha var</p>
            <p className="mt-1 font-display text-lg font-bold text-ink">
              {detail.openNearby} açık ilan daha var
            </p>
            <p className="mt-1 text-[0.78rem] leading-relaxed text-ink-soft">
              Yakınındaki diğer ihtiyaçlara da göz at; bir poşet fazla alışveriş bir komşunun
              akşamını kurtarabilir.
            </p>
            <Link href={`/ilanlar?kategori=${listing.category}`} className="btn btn-outline btn-sm mt-3 w-full">
              Benzer ilanlara bak
            </Link>
          </div>
        </aside>
      </div>

      {isOwner && (
        <section className="card mt-6 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-ink">
              İlanına gelen yanıtlar ({listingResponses.length})
            </h2>
            <Link href="/panel" className="btn btn-outline btn-sm">
              Panelimde yönet
            </Link>
          </div>
          {listingResponses.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-dashed border-black/15 bg-cream/60 p-5 text-sm text-ink-soft">
              Henüz yanıt yok. İlanın panoda ve arama sonuçlarında görünüyor; komşuların görmesi
              için biraz zaman tanı.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {listingResponses.map(({ response, responder }) => (
                <li key={response.id} className="rounded-2xl border border-black/10 bg-cream/50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`grid h-10 w-10 place-items-center rounded-xl text-xs font-bold ${avatarColor(responder.name)}`}
                      >
                        {initials(responder.name)}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">{responder.name}</p>
                        <p className="text-[0.72rem] text-ink-soft">
                          {locationLabel(responder.city, responder.district)} · {timeAgo(response.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <ResponseStatusChip status={response.status} />
                      <a href={phoneHref(responder.phone)} className="btn btn-outline btn-sm">
                        📞 {formatPhone(responder.phone)}
                      </a>
                    </div>
                  </div>
                  {response.message && (
                    <p className="mt-2.5 rounded-xl bg-white/80 p-3 text-[0.85rem] leading-relaxed text-ink">
                      “{response.message}”
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/mesajlar/${response.id}`} className="btn btn-primary btn-sm">
                      💬 Yazış
                    </Link>
                    {[
                      { value: "kabul", label: "Yardımı kabul et" },
                      { value: "tamamlandi", label: "Teslim edildi" },
                      { value: "iptal", label: "Vazgeç" },
                    ].map((option) => (
                      <form key={option.value} action={updateResponseStatusAction}>
                        <input type="hidden" name="responseId" value={response.id} />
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
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {!isOwner && listingResponses.length > 0 && (
        <p className="mt-4 text-center text-[0.78rem] text-ink-soft">
          Bu ilana {listingResponses.length} komşu yanıt verdi. Yanıtların içerikleri yalnızca ilan
          sahibiyle paylaşılır.
        </p>
      )}
    </div>
  );
}
