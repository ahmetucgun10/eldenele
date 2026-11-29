import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-shell grid min-h-[60vh] place-items-center py-16">
      <div className="card max-w-lg p-8 text-center">
        <p className="text-4xl" aria-hidden="true">
          🧺
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-ink">
          Bu sayfayı mahallede bulamadık
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Aradığın ilan kaldırılmış ya da adres değişmiş olabilir. Açık ilanlara göz atarak devam
          edebilirsin.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/ilanlar" className="btn btn-primary">
            Açık ilanlar
          </Link>
          <Link href="/" className="btn btn-outline">
            Ana sayfa
          </Link>
        </div>
      </div>
    </div>
  );
}
