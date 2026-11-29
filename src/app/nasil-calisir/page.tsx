import Link from "next/link";
import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Nasıl çalışır?",
  description:
    "Komşudan nasıl çalışır? İlan oluşturma, yanıt verme, telefon bilgilerinin gizliliği, portal üzerinden yazışma ve güvenli teslim kuralları.",
};

const steps = [
  {
    number: "01",
    title: "Hesabını oluştur",
    body: "İhtiyaç sahibi, yardımsever ya da ikisi olarak ücretsiz kayıt ol. Adın, telefonun ve mahallen yeterli. Telefonun ilanlarda maskelenir.",
    emoji: "🙋",
    detail: ["Ücretsiz üyelik", "81 il · 973 ilçe", "49.582 mahalle"],
  },
  {
    number: "02",
    title: "İlan oluştur ya da ilan bul",
    body: "Ekmek, meyve sebze, market alışverişi, giysi, ayakkabı ya da ev eşyası... Kategorini seç, ihtiyacını kısaca anlat, aciliyetini belirt.",
    emoji: "📝",
    detail: ["7 kategori", "Acil ilan seçeneği", "Bağış ilanı desteği"],
  },
  {
    number: "03",
    title: "Yanıt ver, iletişim açılsın",
    body: "Yardımsever bir ilana yanıt verdiğinde ilan sahibinin telefon numarası açılır. Sana da onun numarası gösterilir; aynı şekilde ilan sahibi de senin numaranı görür.",
    emoji: "🤝",
    detail: ["Karşılıklı numara", "Panelde takip", "Tek ilan için geçerli"],
  },
  {
    number: "04",
    title: "Yazış, buluş ve teslim et",
    body: "Portal içindeki mesaj kutusunda buluşma saatini ve yerini konuş. Yardım teslim edildiğinde ilanı veya yanıtı “tamamlandı” olarak işaretle.",
    emoji: "🚪",
    detail: ["Portal içi mesaj", "Hazır mesaj şablonları", "Durum takibi"],
  },
];

const faqs = [
  {
    q: "Telefon numaram herkese görünür mü?",
    a: "Hayır. İlan sayfalarında numara maskelenir (05XX ••• •• XX). Numaralar yalnızca iki durumda açılır: ilanı sen yanıtladıysan ilan sahibinin numarasını, ilanına biri yanıt verdiyse yanıtlayan komşunun numarasını görürsün. Bu erişim yalnızca o ilan ve o yanıt için geçerlidir.",
  },
  {
    q: "Komşudan ücretli mi? Komisyon alıyor mu?",
    a: "Hayır. Platform tamamen ücretsizdir. İlan vermek, yanıtlamak, yazışmak ve telefonlaşmak için ödeme yapılmaz. Komşudan bir bağış toplama veya para transferi aracı değildir; amaç doğrudan komşuya ulaşan yardımlaşmadır.",
  },
  {
    q: "Para yardımı isteyebilir miyim?",
    a: "Platform ayni yardım (ekmek, gıda, giysi, ayakkabı, eşya, market ürünü) için tasarlandı. Nakit talepleri güvenlik nedeniyle kaldırılabilir. Kapıda nakit ya da kart bilgisi paylaşmamanı öneririz.",
  },
  {
    q: "İlanıma gelen yanıtı nasıl kabul ederim?",
    a: "Panelindeki “İlanlarıma gelen yanıtlar” bölümünde yanıt veren komşunun telefonunu görürsün. “Kabul et” ile yardımı kabul ettiğini işaretleyebilir, “Teslim edildi” ile süreci tamamlayabilirsin. İlan durumu buna göre güncellenir.",
  },
  {
    q: "Kendi ilanıma yanıt verebilir miyim?",
    a: "Hayır. Bir ilanın sahibi kendi ilanına yardım yanıtı veremez. İlanına gelen yanıtları panelinden yönetebilirsin.",
  },
  {
    q: "İlanımı nasıl kapatırım?",
    a: "Panelinde ilanının altındaki “Tamamlandı” düğmesine basabilir ya da ilan sayfasındaki durum seçeneklerini kullanabilirsin. Tamamlanan ilanlar açık panodan kalkar.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="page-shell py-10">
      <div className="max-w-3xl">
        <span className="section-label">rehber</span>
        <h1 className="mt-2 text-[clamp(2rem,4.6vw,3.1rem)] font-bold leading-tight text-ink">
          Bir komşuya ulaşmak <span className="text-forest">dört adım</span>
        </h1>
        <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">
          Komşudan; Türkiye&apos;nin 81 il, 973 ilçe ve 49.582 mahallesini kapsayan adres ağıyla
          aynı çevrede yaşayan insanların eşya, giysi, ayakkabı, pazardan bir poşet meyve
          sebze, fırından ekmek ve market ihtiyaçlarında yardımlaştığı bir platformdur. İhtiyaç
          sahibi ve yardımsever aynı alanda buluşur; iletişim bilgileri ise kontrollü paylaşılır.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/kayit" className="btn btn-primary">
            Ücretsiz katıl
          </Link>
          <Link href="/ilanlar" className="btn btn-outline">
            Açık ilanları gör
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {steps.map((step) => (
          <div key={step.number} className="card relative overflow-hidden p-5 md:p-6">
            <span className="absolute right-5 top-4 font-display text-3xl font-bold text-sand">
              {step.number}
            </span>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-2xl" aria-hidden="true">
              {step.emoji}
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-ink">{step.title}</h2>
            <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink-soft">{step.body}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {step.detail.map((item) => (
                <span key={item} className="chip bg-cream-deep text-ink-soft">
                  {item}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <section className="mt-12 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[2rem] border border-forest/15 bg-forest p-6 text-white md:p-8">
          <span className="section-label !text-amber">gizlilik</span>
          <h2 className="mt-2 font-display text-2xl font-bold">
            Telefon numaraları nasıl korunuyor?
          </h2>
          <div className="mt-4 space-y-3 text-[0.86rem] leading-relaxed text-white/85">
            <p>
              <strong className="text-white">1. İlanda maskeli numara:</strong> İlan sayfasında
              numaranın yalnızca ilk 4 ve son 2 hanesi görünür. Ziyaretçiler ve arama motorları tam
              numaraya ulaşamaz.
            </p>
            <p>
              <strong className="text-white">2. Yanıtla açılır:</strong> Bir yardımsever ilanı
              yanıtladığında, ilan sahibinin numarası yalnızca o yardımseverin oturumunda açılır.
              Aynı anda ilan sahibi de yanıt verenin numarasını görür.
            </p>
            <p>
              <strong className="text-white">3. Kayıt ve eşleşme:</strong> Numaralar, yalnızca
              aynı ilan üzerinden eşleşen iki kişi arasında paylaşılır. Üçüncü kişiler yanıt
              içeriklerini göremez.
            </p>
            <p>
              <strong className="text-white">4. Portal içi yazışma:</strong> Telefonlaşmak
              istemezsen mesaj kutusunu kullanabilirsin. Tüm konuşmalar yalnızca taraflar
              arasında görünür.
            </p>
          </div>
        </div>

        <div id="guvenlik" className="card p-6 md:p-8">
          <span className="section-label">güvenlik</span>
          <h2 className="mt-2 font-display text-2xl font-bold text-ink">
            Güvenli dayanışma için 8 kural
          </h2>
          <ul className="mt-4 space-y-2.5 text-[0.86rem] leading-relaxed text-ink-soft">
            {[
              "Buluşmaları gündüz ve kalabalık noktalarda yap.",
              "Kapıda nakit, kart ya da banka bilgisi paylaşma.",
              "Ev adresi yerine mahalle veya ortak buluşma noktası kullan.",
              "İhtiyaçtan fazlasını isteme; adil ve ölçülü ol.",
              "Yardım kapıda teslim edilirken yalnız kalma.",
              "Kişisel bilgi (TC, banka, şifre) asla paylaşma.",
              "Yardım tamamlanınca ilanı kapat, geri bildirimde bulun.",
              "Şüpheli durumları platform yönetimine bildir.",
            ].map((rule) => (
              <li key={rule} className="flex gap-2">
                <span className="text-forest" aria-hidden="true">
                  ✓
                </span>
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <span className="section-label">kategoriler</span>
        <h2 className="mt-2 font-display text-2xl font-bold text-ink">Hangi ihtiyaçlar paylaşılır?</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/ilanlar?kategori=${category.slug}`}
              className="card flex items-start gap-3 p-4 transition hover:-translate-y-0.5 hover:border-forest/30"
            >
              <span className="text-xl" aria-hidden="true">
                {category.emoji}
              </span>
              <span>
                <span className="block text-[0.86rem] font-bold text-ink">{category.label}</span>
                <span className="block text-[0.74rem] leading-relaxed text-ink-soft">
                  {category.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <span className="section-label">sık sorulanlar</span>
        <h2 className="mt-2 font-display text-2xl font-bold text-ink">Merak edilenler</h2>
        <div className="mt-4 space-y-2.5">
          {faqs.map((faq) => (
            <details key={faq.q} className="card group p-4 md:p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[0.92rem] font-bold text-ink">
                {faq.q}
                <span className="text-forest transition group-open:rotate-45" aria-hidden="true">
                  ＋
                </span>
              </summary>
              <p className="mt-2.5 text-[0.86rem] leading-relaxed text-ink-soft">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-12 rounded-[2rem] bg-amber p-7 text-[#2c1c04] md:flex md:items-center md:justify-between md:gap-6">
        <div>
          <h2 className="font-display text-2xl font-bold">Bugün bir komşuna destek ol</h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#3d2a0b]">
            Bir poşet sebze, bir somun ekmek, bir çift ayakkabı... Küçük bir yardım mahallede büyük
            bir fark yaratır.
          </p>
        </div>
        <Link href="/ilanlar" className="btn mt-4 bg-[#2c1c04] text-white hover:bg-[#45300d] md:mt-0">
          Açık ilanlara göz at
        </Link>
      </div>
    </div>
  );
}
