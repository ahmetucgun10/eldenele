import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth-forms";
import { getCurrentUser, safeRedirectTarget } from "@/lib/auth";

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

          <div className="mt-5">
            <LoginForm redirectTo={redirectTo} />
          </div>
        </div>

        <div className="space-y-4">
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
