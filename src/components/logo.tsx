import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="Komşudan ana sayfa">
      <span className="relative grid h-10 w-10 place-items-center rounded-[14px] bg-forest text-white shadow-[0_8px_20px_-12px_rgba(17,64,49,0.9)] transition group-hover:-rotate-3">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true">
          <path
            d="M5 15.2 16 5.8l11 9.4"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.6 14.6V26h16.8V14.6"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 23.1s-4.3-2.6-4.3-5.3a2.5 2.5 0 0 1 4.3-1.7 2.5 2.5 0 0 1 4.3 1.7c0 2.7-4.3 5.3-4.3 5.3Z"
            fill="#e0a045"
          />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] font-bold text-ink">Komşudan</span>
          <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-soft">
            mahallenin dayanışma ağı
          </span>
        </span>
      )}
    </Link>
  );
}
