import { categoryMeta } from "@/lib/constants";

export function CategoryVisual({
  slug,
  className = "h-28",
}: {
  slug: string;
  className?: string;
}) {
  const meta = categoryMeta(slug);
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${meta.gradient} ${className}`}
      aria-hidden="true"
    >
      <div className="paper-grid absolute inset-0 opacity-30" />
      <span className="absolute -right-3 -bottom-6 text-[6.5rem] leading-none opacity-25 blur-[0.3px]">
        {meta.emoji}
      </span>
      <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-2xl bg-white/20 text-2xl backdrop-blur-sm">
        {meta.emoji}
      </span>
      <span className="absolute bottom-3 right-4 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-white/70">
        {meta.short}
      </span>
    </div>
  );
}

export function CategoryIcon({ slug }: { slug: string }) {
  const meta = categoryMeta(slug);
  return (
    <span
      className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br text-xl ${meta.gradient}`}
      aria-hidden="true"
    >
      {meta.emoji}
    </span>
  );
}
