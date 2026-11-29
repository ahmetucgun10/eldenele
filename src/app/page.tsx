import Image from "next/image";
import Link from "next/link";
import { CategoryVisual } from "@/components/category-visual";
import { ListingCard } from "@/components/listing-card";
import { CATEGORIES } from "@/lib/constants";
import { getHomeData } from "@/lib/data";
import { maskPhone } from "@/lib/format";

export const dynamic = "force-dynamic";

const steps = [
  {
    number: "01",
    title: "İhtiyacını ya da bağışını paylaş",
    body: "Bir poşet meyve, fırından ekmek, çocuğa mont veya ayakkabı... Kategorini seç, mahalleni yaz ve ilanını oluştur. Üyelik ücretsiz.",
    emoji: "📝",
  },
  {
    number: "02",
    title: "Komşular ilanına yanıt versin",
    body: "Yakınındaki yardımseverler ilanı görür ve portal üzerinden yanıt verir. Yanıt geldiğinde karşılıklı telefon bilgileri açılır.",
    emoji: "🤝",
  },
  {
    number: "03",
    title: "Yazış, buluş ve yardımı teslim et",
    body: "Komşudan mesaj kutusunda saat ve buluşma noktasını konuşun. Yardım tamamlanınca ilanı kapatın, güven ağı büyüsün.",
    emoji: "🚪",
  },
];

export default async function HomePage() {
  const { recent, stats } = await getHomeData();

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="page-shell grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div className="fade-up">
            <span className="section-label">
              <span className="h-2 w-2 rounded-full bg-leaf" aria-hidden="true" />
              mahallede dayanışma
            </span>
            <h1 className="mt-4 text-[clamp(2.3rem,5.2vw,3.9rem)] font-bold leading-[1.03] text-ink">
              Bir poşet meyve,
              <br />
              bir somun ekmek,
              <br />
              <span className="text-forest">kocaman bir dayanışma.</span>
            </h1>
            <p className="mt-5 max-w-xl text-[1rem] leading-relaxed text-ink-soft">
              Komşudan; aynı çevrede yaşayan insanların eşya, giysi, ayakkabı, pazardan bir poşet
              meyve sebze, fırından ekmek ve market ihtiyaçları için birbirine destek olduğu
              platformdur. İhtiyacını ilan et, yardımsever komşularla tanış.
            </p>

            <form action="/ilanlar" className="mt-6 flex max-w-xl gap-2">
              <div className="relative flex-1">
                <span
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
                  aria-hidden="true"
                >
                  🔍
                </span>
                <input
                  type="search"
                  name="q"
                  className="input pl-10"
                  placeholder="Ekmek, mont, ayakkabı, Kadıköy..."
                  aria-label="İlanlarda ara"
                />
              </div>
              <button type="submit" className="btn btn-amber shrink-0">
                İlan ara
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/ilanlar/yeni" className="btn btn-primary">
                🤲 İhtiyacım var, ilan ver
              </Link>
              <Link href="/ilanlar" className="btn btn-outline">
                💚 Yardım etmek istiyorum
              </Link>
            </div>

            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-ink-soft">
              <span aria-hidden="true">🔒</span>
              Telefon numaraları ilanda gizlidir. Yalnızca ilanı yanıtlayan yardımsever ve ilan
              sahibi birbirinin numarasını görebilir.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-2xl border border-forest/15 bg-white/60 px-3.5 py-2.5 text-[0.72rem] font-semibold text-ink-soft">
              <span className="inline-flex items-center gap-1 text-forest">
                <span aria-hidden="true">📍</span> Türkiye geneli
              </span>
              <span>81 il</span>
              <span className="text-sand" aria-hidden="true">•</span>
              <span>973 ilçe</span>
              <span className="text-sand" aria-hidden="true">•</span>
              <span>49.582 mahalle</span>
            </div>
          </div>

          <div className="relative fade-up">
            <div className="card relative overflow-hidden rounded-[2rem] p-2">
              <Image
                src="/images/hero.jpg"
                alt="Kapıda bir poşet meyve ve ekmek uzatan iki komşu illüstrasyonu"
                width={1100}
                height={733}
                priority
                className="h-full w-full rounded-[1.6rem] object-cover"
              />
            </div>
            <div className="card absolute -bottom-5 left-3 flex items-center gap-2.5 px-3.5 py-2.5 sm:left-6">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-clay/10 text-lg" aria-hidden="true">
                🥖
              </span>
              <div>
                <p className="text-[0.7rem] font-bold text-ink">Fırından 2 ekmek talebi</p>
                <p className="text-[0.65rem] text-ink-soft">Üsküdar · 12 dk önce yanıtlandı</p>
              </div>
            </div>
            <div className="card absolute -top-4 right-2 hidden items-center gap-2.5 px-3.5 py-2.5 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-mint text-lg" aria-hidden="true">
                🤝
              </span>
              <div>
                <p className="text-[0.7rem] font-bold text-ink">{stats.helps} yardım yanıtı</p>
                <p className="text-[0.65rem] text-ink-soft">komşudan komşuya</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell">
        <div className="grid gap-3 rounded-3xl border border-black/10 bg-white/60 p-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { value: stats.openListings, label: "Yardım bekleyen ilan", emoji: "🧺" },
            { value: stats.completedListings, label: "Tamamlanan yardım", emoji: "✅" },
            { value: stats.neighbors, label: "Dayanışan komşu", emoji: "👥" },
            { value: stats.helps, label: "Verilen yanıt", emoji: "🤝" },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-3 rounded-2xl bg-cream/70 px-4 py-3">
              <span className="text-xl" aria-hidden="true">
                {stat.emoji}
              </span>
              <div>
                <p className="font-display text-2xl font-bold leading-none text-forest">
                  {stat.value}
                </p>
                <p className="mt-1 text-[0.72rem] font-medium text-ink-soft">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="page-shell mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-label">iki kapı, tek mahalle</span>
            <h2 className="mt-2 text-[clamp(1.7rem,3.4vw,2.4rem)] font-bold text-ink">
              Sen nasıl katılmak istersin?
            </h2>
          </div>
          <p className="max-w-sm text-sm text-ink-soft">
            İhtiyacını paylaşan da yardım eden de aynı platformda. Hesap türünü sonradan
            değiştirmene gerek yok; iki rolü de kullanabilirsin.
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="card relative overflow-hidden p-6">
            <div className="paper-grid absolute inset-0 opacity-40" />
            <div className="relative">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-clay/10 text-2xl" aria-hidden="true">
                🤲
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-ink">İhtiyaç sahibiyim</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                Ev, giysi, gıda ya da market ihtiyacını mahalle komşularına duyur. Yanıt veren
                yardımseverle portal üzerinden konuş, telefonlaş.
              </p>
              <ul className="mt-4 space-y-1.5 text-[0.82rem] text-ink-soft">
                <li>✓ İlan açmak ücretsiz, komisyon yok</li>
                <li>✓ Kimliğin ve telefonun herkese açık değil</li>
                <li>✓ Yardımı kabul edip etmemek sana bağlı</li>
              </ul>
              <Link href="/kayit?rol=ihtiyac" className="btn btn-primary mt-5">
                İhtiyaç sahibi olarak katıl
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.5rem] border border-forest/20 bg-forest p-6 text-white shadow-[0_24px_50px_-34px_rgba(17,64,49,0.9)]">
            <div className="paper-grid absolute inset-0 opacity-20" />
            <span className="absolute -right-4 -bottom-6 text-[7rem] leading-none opacity-20" aria-hidden="true">
              💚
            </span>
            <div className="relative">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-2xl" aria-hidden="true">
                💚
              </span>
              <h3 className="mt-4 font-display text-xl font-bold">Yardımseverim</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/80">
                Çevrendeki ihtiyaçları gör, bir poşet sebze, bir çift ayakkabı ya da bir saatlik
                nakliye desteğiyle komşunun gününü değiştir.
              </p>
              <ul className="mt-4 space-y-1.5 text-[0.82rem] text-white/85">
                <li>✓ Yanıt verdiğinde iletişim bilgisi açılır</li>
                <li>✓ Sadece yapabileceğin yardımı seç</li>
                <li>✓ Yanıtlar panelinde tek yerde toplanır</li>
              </ul>
              <Link href="/kayit?rol=yardimci" className="btn btn-amber mt-5">
                Yardımsever olarak katıl
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="section-label">ne ihtiyaç var?</span>
            <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-bold text-ink">
              Kategoriler
            </h2>
          </div>
          <Link href="/ilanlar" className="btn btn-outline btn-sm">
            Tüm ilanlar →
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/ilanlar?kategori=${category.slug}`}
              className="card group overflow-hidden transition hover:-translate-y-0.5 hover:border-forest/30"
            >
              <CategoryVisual slug={category.slug} className="h-20" />
              <div className="p-3.5">
                <p className="text-sm font-bold text-ink group-hover:text-forest">{category.label}</p>
                <p className="mt-0.5 line-clamp-2 text-[0.72rem] leading-relaxed text-ink-soft">
                  {category.description}
                </p>
              </div>
            </Link>
          ))}
          <Link
            href="/ilanlar/yeni"
            className="group flex flex-col justify-center gap-2 rounded-3xl border border-dashed border-forest/35 bg-mint/40 p-4 transition hover:bg-mint/70"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-forest text-lg text-white" aria-hidden="true">
              ＋
            </span>
            <span className="text-sm font-bold text-forest">Aradığını bulamadın mı?</span>
            <span className="text-[0.72rem] leading-relaxed text-ink-soft">
              Kendi ihtiyacını ilan olarak paylaş, komşular görsün.
            </span>
          </Link>
        </div>
      </section>

      <section className="page-shell mt-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="section-label">komşudan son ilanlar</span>
            <h2 className="mt-2 text-[clamp(1.6rem,3vw,2.2rem)] font-bold text-ink">
              Yardım bekleyen ihtiyaçlar
            </h2>
          </div>
          <Link href="/ilanlar" className="btn btn-outline btn-sm">
            Hepsini gör →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="card mt-5 p-8 text-center">
            <p className="text-2xl" aria-hidden="true">
              🧺
            </p>
            <p className="mt-2 font-display text-lg font-bold text-ink">Henüz açık ilan yok</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-ink-soft">
              Mahalledeki ilk dayanışma ilanını sen oluştur, komşuların görsün.
            </p>
            <Link href="/ilanlar/yeni" className="btn btn-primary mt-4">
              İlan oluştur
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((row) => (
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
      </section>

      <section className="page-shell mt-16">
        <div className="rounded-[2rem] border border-black/10 bg-white/70 p-6 md:p-9">
          <div className="max-w-2xl">
            <span className="section-label">üç adımda dayanışma</span>
            <h2 className="mt-2 text-[clamp(1.7rem,3.4vw,2.4rem)] font-bold text-ink">
              İlan ver, yanıt al, yardımı paylaş
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Komşudan bir bağış toplama platformu değil; doğrudan komşuya ulaşan bir yardımlaşma
              alanıdır. Aracı yok, para yok.
            </p>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative rounded-2xl border border-black/10 bg-cream/70 p-5">
                <span className="absolute right-4 top-4 font-display text-2xl font-bold text-sand">
                  {step.number}
                </span>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-xl shadow-sm" aria-hidden="true">
                  {step.emoji}
                </span>
                <h3 className="mt-3 text-[0.98rem] font-bold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-[0.82rem] leading-relaxed text-ink-soft">{step.body}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-mint/70 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="font-display text-lg font-bold text-forest">
                Mahallende dayanışmaya katıl.
              </p>
              <p className="mt-1 text-sm text-ink-soft">
                İhtiyaç sahibi ya da yardımsever olarak ücretsiz hesap aç, ilk ilanını dakikalar içinde ver.
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/giris" className="btn btn-primary btn-sm">
                Giriş yap
              </Link>
              <Link href="/kayit" className="btn btn-outline btn-sm">
                Ücretsiz kayıt ol
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-shell mt-12">
        <div className="grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
          <div className="relative overflow-hidden rounded-[2rem] bg-amber p-7 text-[#2c1c04]">
            <div className="paper-grid absolute inset-0 opacity-25" />
            <div className="relative">
              <h2 className="font-display text-2xl font-bold">Bir komşunun sofrasına dokun.</h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#3d2a0b]">
                Bugün bir poşet meyve, yarın bir çift ayakkabı... Küçük yardımlar birleşince
                mahallenin tamamı güçlenir. İlk adımı atmak için bir ilan yanıtlaman yeterli.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  href="/ilanlar"
                  className="btn bg-[#2c1c04] text-white hover:bg-[#45300d]"
                >
                  Açık ilanları gör
                </Link>
                <Link
                  href="/nasil-calisir"
                  className="btn border border-[#2c1c04]/25 bg-white/40 text-[#2c1c04] hover:bg-white/60"
                >
                  Nasıl çalışır?
                </Link>
              </div>
            </div>
          </div>
          <div className="card p-6">
            <span className="section-label">gizlilik sözü</span>
            <h3 className="mt-2 font-display text-xl font-bold text-ink">
              Telefonun, yanıt gelene kadar gizli
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              İlanlarda telefon numarası maskelenir. Yalnızca aynı ilanın sahibi ve ilanı
              yanıtlayan yardımsever birbirinin numarasını görür; iletişim portal içindeki mesaj
              kutusunda da sürebilir.
            </p>
            <div className="mt-4 rounded-2xl border border-black/10 bg-cream/70 p-4 font-mono text-sm tracking-widest text-ink-soft">
              {maskPhone("05320000000")}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
