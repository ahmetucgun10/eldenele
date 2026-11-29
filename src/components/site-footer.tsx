import Link from "next/link";
import { Logo } from "@/components/logo";

const columns = [
  {
    title: "Dayanışma",
    links: [
      { href: "/ilanlar", label: "Açık ilanlar" },
      { href: "/ilanlar/yeni", label: "İlan oluştur" },
      { href: "/panel", label: "Panelim" },
    ],
  },
  {
    title: "Bilgi",
    links: [
      { href: "/nasil-calisir", label: "Nasıl çalışır?" },
      { href: "/nasil-calisir#guvenlik", label: "Güvenlik ve gizlilik" },
      { href: "/kayit", label: "Komşu ol" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-black/10 bg-cream-deep/60 pb-24 pt-12 md:pb-12">
      <div className="page-shell grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
            Komşudan, aynı mahallede yaşayan insanların birbirine ekmek, meyve, giysi ya da bir
            poşet market alışverişiyle destek olabildiği ücretsiz bir dayanışma ağıdır.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1.5 text-xs font-semibold text-forest">
            <span className="h-2 w-2 rounded-full bg-leaf" aria-hidden="true" />
            Komşuluk parasız, dayanışma gönüllü.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h3 className="text-sm font-bold text-ink">{column.title}</h3>
            <ul className="mt-3 space-y-2">
              {column.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-ink-soft transition hover:text-forest"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="page-shell mt-10 flex flex-col gap-2 border-t border-black/10 pt-5 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Komşudan · Mahalle dayanışma platformu</p>
        <p>Telefon bilgileri yalnızca ilan yanıtlandığında paylaşılır.</p>
      </div>
    </footer>
  );
}
