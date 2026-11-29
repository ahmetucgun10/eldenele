import Link from "next/link";
import type { Metadata } from "next";
import { ListingForm } from "@/components/listing-form";
import { requireUser } from "@/lib/auth";
import { roleLabel } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "İlan oluştur",
  description:
    "Komşularına ihtiyacını duyur: market, ekmek, meyve sebze, giysi, ayakkabı ya da eşya ilanı oluştur.",
};

export default async function NewListingPage() {
  const user = await requireUser("/ilanlar/yeni");

  return (
    <div className="page-shell py-8 md:py-10">
      <nav className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
        <Link href="/" className="hover:text-forest">
          Ana sayfa
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/ilanlar" className="hover:text-forest">
          İlanlar
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">Yeni ilan</span>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        <div className="card p-5 md:p-7">
          <span className="section-label">yeni ilan</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">
            Komşularına nasıl bir ihtiyaç var?
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            İlanını kısaca ama net yaz. Ne kadar, ne zaman ve hangi mahallede ihtiyacın olduğunu
            belirtmen, doğru komşuyla buluşmanı kolaylaştırır.
          </p>
          <div className="mt-6">
            <ListingForm
              userId={user.id}
              defaultCity={user.city}
              defaultDistrict={user.district}
              defaultNeighborhood={user.neighborhood}
            />
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="card p-5">
            <p className="section-label">ilan sahibi</p>
            <p className="mt-1.5 font-display text-lg font-bold text-ink">{user.name}</p>
            <p className="text-[0.78rem] text-ink-soft">
              {roleLabel(user.role)} · {user.district ? `${user.district}, ` : ""}
              {user.city}
            </p>
            <p className="mt-2 rounded-xl bg-cream-deep/70 px-3 py-2 text-[0.74rem] leading-relaxed text-ink-soft">
              İlanın bu hesapla yayınlanır. Yanıtlar panelinde birikir; istediğin zaman durumu
              güncelleyebilirsin.
            </p>
          </div>

          <div className="rounded-[1.5rem] border border-forest/15 bg-mint/60 p-5">
            <h2 className="font-display text-lg font-bold text-forest">İyi bir ilan nasıl olur?</h2>
            <ul className="mt-2 space-y-2 text-[0.8rem] leading-relaxed text-ink-soft">
              <li>
                <strong className="text-ink">Net ol:</strong> “2 ekmek”, “1 poşet sebze”, “7 yaş
                mont”.
              </li>
              <li>
                <strong className="text-ink">Zaman ver:</strong> “Yarın akşam” gibi bir aralık
                paylaş.
              </li>
              <li>
                <strong className="text-ink">Buluşma noktası:</strong> Adres yerine “fırın önü”
                gibi ortak nokta öner.
              </li>
              <li>
                <strong className="text-ink">Teşekkür et:</strong> Yardım tamamlanınca durumu
                güncelle.
              </li>
            </ul>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg font-bold text-ink">Adım adım</h2>
            <ol className="mt-2 space-y-2 text-[0.8rem] text-ink-soft">
              <li>1. İlanı yayınla (ücretsiz)</li>
              <li>2. Yanıtları panelinde gör</li>
              <li>3. Kabul et, telefonlaş, yazış</li>
              <li>4. Yardımı teslim al, ilanı kapat</li>
            </ol>
            <Link href="/nasil-calisir" className="btn btn-outline btn-sm mt-3 w-full">
              Güvenlik ipuçları
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
