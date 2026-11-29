import Link from "next/link";
import type { Metadata } from "next";
import { ListingCard } from "@/components/listing-card";
import { CATEGORIES } from "@/lib/constants";
import { ListingLocationFilter } from "@/components/location-picker";
import { getBrowseListings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "İlanlar",
  description:
    "Mahallendeki açık yardım ilanlarını incele: ekmek, meyve sebze, market, giysi, ayakkabı ve eşya ihtiyaçlarına destek ol.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function ListingsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = single(params.q);
  const category = single(params.kategori);
  const type = single(params.tur);
  const city = single(params.sehir);
  const district = single(params.ilce);
  const urgency = single(params.aciliyet);
  const sort = single(params.sirala);

  const rows = await getBrowseListings({ q, category, type, city, district, urgency, sort });

  const activeFilters = [
    q ? { label: `“${q}”`, href: buildHref({ q, category, type, city, district, urgency, sort }, "q") } : null,
    category
      ? {
          label: CATEGORIES.find((item) => item.slug === category)?.label ?? category,
          href: buildHref({ q, category, type, city, district, urgency, sort }, "kategori"),
        }
      : null,
    type
      ? { label: type === "bagis" ? "Bağış ilanları" : "İhtiyaç ilanları", href: buildHref({ q, category, type, city, district, urgency, sort }, "tur") }
      : null,
    city ? { label: city, href: buildHref({ q, category, type, city, district, urgency, sort }, "sehir") } : null,
    district
      ? { label: district, href: buildHref({ q, category, type, city, district, urgency, sort }, "ilce") }
      : null,
    urgency
      ? { label: urgency === "acil" ? "Sadece acil" : "Normal", href: buildHref({ q, category, type, city, urgency, sort }, "aciliyet") }
      : null,
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <div className="page-shell py-8 md:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-label">mahalle panosu</span>
          <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.7rem)] font-bold text-ink">
            Açık yardım ilanları
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Yakınındaki ihtiyaçları filtrele, uygun olan ilanı yanıtla. Yanıt verdiğinde ilan
            sahibinin telefon numarası senin için görünür olur.
          </p>
        </div>
        <Link href="/ilanlar/yeni" className="btn btn-primary">
          ＋ İlan oluştur
        </Link>
      </div>

      <form
        action="/ilanlar"
        className="card mt-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        <div className="md:col-span-1">
          <label htmlFor="q" className="field-label">
            Ne arıyorsun?
          </label>
          <input
            id="q"
            name="q"
            defaultValue={q}
            className="input"
            placeholder="Ekmek, mont, Kadıköy..."
          />
        </div>
        <div>
          <label htmlFor="kategori" className="field-label">
            Kategori
          </label>
          <select id="kategori" name="kategori" defaultValue={category} className="input">
            <option value="">Tümü</option>
            {CATEGORIES.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tur" className="field-label">
            İlan türü
          </label>
          <select id="tur" name="tur" defaultValue={type} className="input">
            <option value="">Tümü</option>
            <option value="ihtiyac">İhtiyaç</option>
            <option value="bagis">Bağış</option>
          </select>
        </div>
        <ListingLocationFilter defaultCity={city} defaultDistrict={district} />
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <label htmlFor="aciliyet" className="field-label">
              Aciliyet
            </label>
            <select id="aciliyet" name="aciliyet" defaultValue={urgency} className="input">
              <option value="">Tümü</option>
              <option value="acil">Acil</option>
              <option value="normal">Normal</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary shrink-0">
            Filtrele
          </button>
        </div>
        <input type="hidden" name="sirala" value={sort} />
      </form>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link
          href="/ilanlar"
          className={`chip border ${
            category ? "border-black/10 bg-white/70 text-ink-soft" : "border-forest bg-forest text-white"
          }`}
        >
          Tüm kategoriler
        </Link>
        {CATEGORIES.map((item) => (
          <Link
            key={item.slug}
            href={`/ilanlar?kategori=${item.slug}`}
            className={`chip border ${
              category === item.slug
                ? "border-forest bg-forest text-white"
                : "border-black/10 bg-white/70 text-ink-soft hover:border-forest/40"
            }`}
          >
            <span aria-hidden="true">{item.emoji}</span>
            {item.short}
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          <strong className="font-bold text-ink">{rows.length}</strong> ilan listeleniyor
          {city && ` · ${city}${district ? `, ${district}` : ""}`}
        </p>
        <div className="flex items-center gap-1.5">
          {[
            { value: "", label: "En yeni" },
            { value: "ilgi", label: "En çok yanıt" },
            { value: "eski", label: "En eski" },
          ].map((option) => {
            const href = buildHref(
              { q, category, type, city, district, urgency, sort: option.value || undefined },
              undefined,
            );
            const active = (sort || "") === option.value;
            return (
              <Link
                key={option.label}
                href={href}
                className={`chip border ${
                  active
                    ? "border-forest/30 bg-mint text-forest"
                    : "border-black/10 bg-white/60 text-ink-soft hover:border-forest/30"
                }`}
              >
                {option.label}
              </Link>
            );
          })}
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[0.72rem] font-semibold text-ink-soft">Aktif filtreler:</span>
          {activeFilters.map((filter) => (
            <Link
              key={filter.label}
              href={filter.href}
              className="chip border border-forest/25 bg-mint text-forest"
            >
              {filter.label} ✕
            </Link>
          ))}
          <Link href="/ilanlar" className="text-[0.72rem] font-semibold text-clay underline">
            Temizle
          </Link>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-3xl" aria-hidden="true">
            🔎
          </p>
          <h2 className="mt-3 font-display text-xl font-bold text-ink">
            Bu filtrelere uygun ilan bulunamadı
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">
            Filtreleri değiştirmeyi dene ya da kendi ihtiyacını ilan olarak paylaş; komşuların
            görmesi için ilk adım sensin.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/ilanlar" className="btn btn-outline btn-sm">
              Filtreleri temizle
            </Link>
            <Link href="/ilanlar/yeni" className="btn btn-primary btn-sm">
              İlan oluştur
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((row) => (
            <ListingCard
              key={row.listing.id}
              listing={row.listing}
              ownerName={row.ownerName}
              responseCount={row.responseCount}
              coverUrl={row.coverUrl}
              mediaCount={row.mediaCount}
            />
          ))}
        </div>
      )}

      <div className="mt-12 rounded-[2rem] border border-forest/15 bg-mint/50 p-6 md:flex md:items-center md:justify-between md:gap-6">
        <div>
          <h2 className="font-display text-xl font-bold text-forest">
            Aradığın ilanı bulamadın mı?
          </h2>
          <p className="mt-1 max-w-xl text-sm text-ink-soft">
            Kendi ihtiyacını kategorisiyle, mahallesiyle ve aciliyetiyle paylaş. Komşuların
            panelinde ve panoda görünür.
          </p>
        </div>
        <Link href="/ilanlar/yeni" className="btn btn-primary mt-4 shrink-0 md:mt-0">
          İhtiyacımı paylaş
        </Link>
      </div>
    </div>
  );
}

function buildHref(
  values: {
    q?: string;
    category?: string;
    type?: string;
    city?: string;
    district?: string;
    urgency?: string;
    sort?: string;
  },
  remove?: string,
): string {
  const params = new URLSearchParams();
  if (values.q && remove !== "q") params.set("q", values.q);
  if (values.category && remove !== "kategori") params.set("kategori", values.category);
  if (values.type && remove !== "tur") params.set("tur", values.type);
  if (values.city && remove !== "sehir") params.set("sehir", values.city);
  if (values.district && remove !== "ilce" && remove !== "sehir") params.set("ilce", values.district);
  if (values.urgency && remove !== "aciliyet") params.set("aciliyet", values.urgency);
  if (values.sort && remove !== "sirala") params.set("sirala", values.sort);
  const query = params.toString();
  return query ? `/ilanlar?${query}` : "/ilanlar";
}
