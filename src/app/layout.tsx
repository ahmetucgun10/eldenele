import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { AuthNav, DesktopNav, MobileNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "Komşudan · Mahallenin dayanışma ağı",
    template: "%s · Komşudan",
  },
  description:
    "Komşuların ekmek, meyve sebze, giysi, ayakkabı ve market ihtiyaçları için birbirine destek olduğu ücretsiz dayanışma platformu. İlan ver, yanıtla, portal üzerinden yazış.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const navUser = user
    ? { id: user.id, name: user.name, role: user.role, isAdmin: user.isAdmin }
    : null;

  return (
    <html lang="tr">
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-50 border-b border-black/5 bg-cream/85 backdrop-blur-md">
          <div className="page-shell flex h-[68px] items-center justify-between gap-4">
            <Logo />
            <DesktopNav user={navUser} />
            <div className="flex items-center gap-3">
              {user && (
                <Link href="/ilanlar/yeni" className="btn btn-primary btn-sm hidden sm:inline-flex">
                  <span aria-hidden="true">＋</span> İlan oluştur
                </Link>
              )}
              <AuthNav user={navUser} />
            </div>
          </div>
        </header>
        <main>{children}</main>
        <SiteFooter />
        <MobileNav user={navUser} />
      </body>
    </html>
  );
}
