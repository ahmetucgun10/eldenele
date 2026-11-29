import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth-forms";
import { getCurrentUser, safeRedirectTarget } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ücretsiz kayıt",
  description:
    "Komşudan'a ihtiyaç sahibi veya yardımsever olarak katıl. İlan ver, komşularına destek ol.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function RegisterPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const redirectTo = safeRedirectTarget(single(params.redirect));
  const requestedRole = single(params.rol);
  const defaultRole = ["ihtiyac", "yardimci", "her_ikisi"].includes(requestedRole)
    ? requestedRole
    : "ihtiyac";

  const user = await getCurrentUser();
  if (user) redirect(redirectTo);

  return (
    <div className="page-shell py-10">
      <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="card p-6 md:p-7">
          <span className="section-label">komşu ol</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">Mahallenin ağına katıl</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            Bir dakikada hesap oluştur. İhtiyacını paylaş, komşularına destek ol, portal üzerinden
            güvenle yazış.
          </p>
          <div className="mt-5">
            <RegisterForm defaultRole={defaultRole} redirectTo={redirectTo} />
          </div>
        </div>

        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#1f6e52] to-[#123f31] p-6 text-white">
            <div className="paper-grid absolute inset-0 opacity-20" />
            <div className="relative">
              <h2 className="font-display text-xl font-bold">Neden Komşudan?</h2>
              <ul className="mt-3 space-y-2.5 text-[0.84rem] leading-relaxed text-white/85">
                <li>🤝 İhtiyaç sahibi ile yardımseveri doğrudan buluşturur.</li>
                <li>🔒 Telefon bilgileri yalnızca yanıt verilince açılır.</li>
                <li>💬 Aracı yok: buluşma, teslim ve iletişim portal üzerinden.</li>
                <li>🧺 Ekmekten ayakkabıya, pazardan eşyaya her ihtiyaç için kategori var.</li>
                <li>📍 Türkiye&apos;nin 81 il, 973 ilçe ve 49.582 mahallesi adres listesinde.</li>
                <li>🆓 İlan vermek, yanıtlamak ve yazışmak tamamen ücretsiz.</li>
              </ul>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg font-bold text-ink">İlk 3 adımın</h2>
            <p className="mt-1 text-[0.74rem] leading-relaxed text-ink-soft">
              Adres seçimi il → ilçe → mahalle sırasıyla yapılır; listede olmayan mahalleleri de
              yazarak ekleyebilirsiniz.
            </p>
            <ol className="mt-3 space-y-3">
              {[
                { n: "1", t: "Hesabını oluştur", d: "Rolünü seç, mahalleni yaz." },
                { n: "2", t: "İlan ver ya da yanıtla", d: "Bir ihtiyaç aç veya açık ilanlara destek ol." },
                { n: "3", t: "Yazış ve teslim et", d: "Telefonlaş, buluş, yardımı tamamla." },
              ].map((step) => (
                <li key={step.n} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint text-[0.75rem] font-bold text-forest">
                    {step.n}
                  </span>
                  <div>
                    <p className="text-[0.86rem] font-bold text-ink">{step.t}</p>
                    <p className="text-[0.76rem] leading-relaxed text-ink-soft">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/giris" className="btn btn-outline btn-sm mt-4 w-full">
              Zaten hesabım var
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
