import {
  LISTING_STATUSES,
  RESPONSE_STATUSES,
  URGENCIES,
  categoryMeta,
} from "@/lib/constants";

export function CategoryChip({ slug, withEmoji = true }: { slug: string; withEmoji?: boolean }) {
  const meta = categoryMeta(slug);
  return (
    <span className={`chip ${meta.chip}`}>
      {withEmoji && <span aria-hidden="true">{meta.emoji}</span>}
      {meta.label}
    </span>
  );
}

export function UrgencyChip({ urgency }: { urgency: string }) {
  const meta = URGENCIES.find((item) => item.value === urgency) ?? URGENCIES[0];
  return (
    <span className={`chip ${meta.chip}`}>
      {urgency === "acil" && <span aria-hidden="true">●</span>}
      {meta.label}
    </span>
  );
}

export function StatusChip({ status }: { status: string }) {
  const meta = LISTING_STATUSES.find((item) => item.value === status) ?? LISTING_STATUSES[0];
  return <span className={`chip ${meta.chip}`}>{meta.label}</span>;
}

export function ResponseStatusChip({ status }: { status: string }) {
  const meta = RESPONSE_STATUSES.find((item) => item.value === status) ?? RESPONSE_STATUSES[0];
  return <span className={`chip ${meta.chip}`}>{meta.label}</span>;
}

export function TypeChip({ type }: { type: string }) {
  if (type === "bagis") {
    return <span className="chip bg-[#fbf0d9] text-[#8a611c]">🎁 Bağış</span>;
  }
  return <span className="chip bg-white/85 text-forest">🤲 İhtiyaç</span>;
}
