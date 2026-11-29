import Link from "next/link";
import type { Listing } from "@/db/schema";
import { CategoryVisual } from "@/components/category-visual";
import { UrgencyChip } from "@/components/badges";
import { avatarColor, initials, locationLabel, timeAgo } from "@/lib/format";
import { categoryMeta } from "@/lib/constants";

export function ListingCard({
  listing,
  ownerName,
  responseCount,
  coverUrl,
  mediaCount = 0,
}: {
  listing: Listing;
  ownerName: string;
  responseCount: number;
  coverUrl?: string | null;
  mediaCount?: number;
}) {
  const meta = categoryMeta(listing.category);

  return (
    <article className="card group flex flex-col overflow-hidden transition duration-200 hover:-translate-y-1 hover:shadow-[0_26px_50px_-32px_rgba(17,64,49,0.65)]">
      <Link href={`/ilanlar/${listing.id}`} className="flex flex-1 flex-col">
        {coverUrl ? (
          <div className="relative h-28 overflow-hidden bg-cream-deep">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            {mediaCount > 1 && (
              <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[0.62rem] font-bold text-white">
                📷 {mediaCount}
              </span>
            )}
          </div>
        ) : (
          <CategoryVisual slug={listing.category} />
        )}
        <div className="flex flex-1 flex-col p-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`chip ${meta.chip}`}>
              <span aria-hidden="true">{meta.emoji}</span>
              {meta.short}
            </span>
            <UrgencyChip urgency={listing.urgency} />
            {listing.type === "bagis" && (
              <span className="chip bg-amber-soft text-[#8a611c]">🎁 Bağış</span>
            )}
          </div>
          <h3 className="mt-2.5 line-clamp-2 font-display text-[1.06rem] font-bold leading-snug text-ink group-hover:text-forest">
            {listing.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[0.82rem] leading-relaxed text-ink-soft">
            {listing.description}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2 pt-4">
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.62rem] font-bold ${avatarColor(ownerName)}`}
              >
                {initials(ownerName)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[0.72rem] font-semibold text-ink">
                  {ownerName}
                </span>
                <span className="block truncate text-[0.68rem] text-ink-soft">
                  {locationLabel(listing.city, listing.district)} · {timeAgo(listing.createdAt)}
                </span>
              </span>
            </div>
            <span className="chip bg-mint text-forest" title="Gelen yardım yanıtı">
              🤝 {responseCount}
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
