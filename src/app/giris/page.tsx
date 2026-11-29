import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { quickLoginAction } from "@/app/actions";
import { LoginForm } from "@/components/auth-forms";
import { getCurrentUser, safeRedirectTarget } from "@/lib/auth";
import { ADMIN_ACCOUNT, DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/demo";
import { phoneHref } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Giriş yap",
  description: "Komşudan hesabına giriş yap, açık ilanları yanıtla ve komşularınla yazış.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function single(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const redirectTo = safeRedirectTarget(single(params.redirect));
  const user = await getCurrentUser();
  if (user) redirect(redirectTo);

  return (
    <div className="page-shell py-10">
      <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="card p-6 md:p-7">
          <span className="section-label">tekrar hoş geldin</span>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink">Komşuna giriş yap</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            İlanlarına gelen yanıtları gör, iletişim bilgilerine ulaş ve portal üzerinden
            yazışmaya devam et.
          </p>

          {single(params.hata) === "demo" && (
            <p className="mt-4 rounded-xl border border-clay/30 bg-[#fdece7] px-3 py-2 text-[0.8rem] font-medium text-clay">
              Demo hesapla giriş yapılamadı. Lütfen aşağıdaki hesaplardan birini seç.
            </p>
          )}

          <div className="mt-5">
            <LoginForm redirectTo={redirectTo} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[1.5rem] border border-forest/15 bg-forest p-5 text-white">
            <p className="section-label !text-amber">demo hesaplar</p>
            <h2 className="mt-2 font-display text-xl font-bold">Hemen denemek için</h2>
            <p className="mt-1 text-[0.8rem] leading-relaxed text-white/80">
              Aşağıdaki hazır hesaplardan biriyle tek tıkla giriş yap. Şifre:{" "}
              <strong className="font-mono">{DEMO_PASSWORD}</strong>
            </p>
            <ul className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((account) => (
                <li key={account.phone} className="rounded-2xl border border-white/15 bg-white/10 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{account.name}</p>
                      <p className="text-[0.7rem] text-white/75">
                        {account.role} · {account.area}
                      </p>
                    </div>
                    <form action={quickLoginAction}>
                      <input type="hidden" name="phone" value={account.phone} />
                      <input type="hidden" name="password" value={DEMO_PASSWORD} />
                      <input type="hidden" name="redirect" value={redirectTo} />
                      <button type="submit" className="btn btn-amber btn-sm whitespace-nowrap">
                        Hızlı giriş
                      </button>
                    </form>
                  </div>
                  <p className="mt-1.5 text-[0.7rem] text-white/70">{account.note}</p>
                  <a
                    href={phoneHref(account.phone)}
                    className="mt-1 inline-block font-mono text-[0.7rem] text-amber"
                  >
                    {account.phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="card border-amber/40 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">Yönetici girişi</h2>
                <p className="mt-1 text-[0.8rem] leading-relaxed text-ink-soft">
                  Platform yönetimi için yönetici hesabı: üyeleri, ilanları, yanıtları ve şikâyet
                  edilen mesajları görüntüle.
                </p>
              </div>
              <span className="chip bg-amber-soft text-[#8a611c]">admin</span>
            </div>
            <div className="mt-3 space-y-1 rounded-xl border border-black/10 bg-cream/70 p-3 font-mono text-[0.8rem] text-ink">
              <p>
                <span className="text-ink-soft">Telefon: </span>
                {ADMIN_ACCOUNT.phone}
              </p>
              <p>
                <span className="text-ink-soft">Şifre: </span>
                {ADMIN_ACCOUNT.password}
              </p>
            </div>
            <form action={quickLoginAction} className="mt-3">
              <input type="hidden" name="phone" value={ADMIN_ACCOUNT.phone} />
              <input type="hidden" name="password" value={ADMIN_ACCOUNT.password} />
              <input type="hidden" name="redirect" value="/admin" />
              <button type="submit" className="btn btn-amber w-full">
                Yönetici olarak giriş yap
              </button>
            </form>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg font-bold text-ink">Hesabın yok mu?</h2>
            <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-soft">
              İhtiyaç sahibi ya da yardımsever olarak ücretsiz katıl. İlan vermek ve yanıtlamak
              için komisyon, aidat yok.
            </p>
            <Link
              href={`/kayit?redirect=${encodeURIComponent(redirectTo)}`}
              className="btn btn-outline mt-3 w-full"
            >
              Ücretsiz komşu ol
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
