"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions";
import { initials } from "@/lib/format";
import { roleLabel } from "@/lib/constants";

type NavUser = { id: number; name: string; role: string; isAdmin?: boolean };

const links = [
  { href: "/ilanlar", label: "İlanlar" },
  { href: "/nasil-calisir", label: "Nasıl çalışır?" },
  { href: "/panel", label: "Panelim" },
];

export function DesktopNav({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const items = user?.isAdmin
    ? [...links, { href: "/admin", label: "Yönetim" }]
    : links;

  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Ana menü">
      {items.map((link) => {
        const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
              active ? "bg-mint text-forest" : "text-ink-soft hover:bg-black/5 hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AuthNav({ user }: { user: NavUser | null }) {
  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/giris" className="btn btn-ghost btn-sm">
          Giriş yap
        </Link>
        <Link href="/kayit" className="btn btn-primary btn-sm">
          Ücretsiz katıl
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/panel"
        className="flex items-center gap-2 rounded-full border border-black/10 bg-white/70 py-1 pl-1 pr-3 transition hover:border-forest/40"
        title={roleLabel(user.role)}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-forest text-xs font-bold text-white">
          {initials(user.name)}
        </span>
        <span className="hidden max-w-28 truncate text-sm font-semibold sm:block">
          {user.name.split(" ")[0]}
        </span>
        {user.isAdmin && (
          <span className="hidden rounded-full bg-amber-soft px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-[#8a611c] sm:inline">
            admin
          </span>
        )}
      </Link>
      <form action={logoutAction}>
        <button type="submit" className="btn btn-ghost btn-sm" aria-label="Çıkış yap">
          Çıkış
        </button>
      </form>
    </div>
  );
}

export function MobileNav({ user }: { user: NavUser | null }) {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Ana sayfa", icon: "🏠" },
    { href: "/ilanlar", label: "İlanlar", icon: "🧺" },
    { href: "/ilanlar/yeni", label: "İlan ver", icon: "➕" },
    user?.isAdmin
      ? { href: "/admin", label: "Yönetim", icon: "⚙️" }
      : user
        ? { href: "/panel", label: "Panelim", icon: "👤" }
        : { href: "/giris", label: "Giriş", icon: "🔑" },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-black/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      aria-label="Mobil menü"
    >
      <div className="mx-auto grid max-w-md grid-cols-4">
        {items.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[0.66rem] font-semibold ${
                active ? "text-forest" : "text-ink-soft"
              }`}
            >
              <span className="text-lg leading-none" aria-hidden="true">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
