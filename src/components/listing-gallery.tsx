"use client";

import { useState } from "react";

type GalleryItem = { id: number; kind: "image" | "video"; url: string };

export function ListingGallery({ items, title }: { items: GalleryItem[]; title: string }) {
  const [active, setActive] = useState(0);
  if (!items.length) return null;
  const current = items[Math.min(active, items.length - 1)];

  return (
    <div className="bg-ink">
      <div className="relative flex aspect-[16/10] max-h-[70vh] w-full items-center justify-center overflow-hidden">
        {current.kind === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={current.id}
            src={current.url}
            alt={`${title} – ${active + 1}. görsel`}
            className="h-full w-full object-contain"
          />
        ) : (
          <video
            key={current.id}
            src={current.url}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          />
        )}
        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setActive((active - 1 + items.length) % items.length)}
              className="absolute left-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-lg font-bold text-ink shadow hover:bg-white"
              aria-label="Önceki"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setActive((active + 1) % items.length)}
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-lg font-bold text-ink shadow hover:bg-white"
              aria-label="Sonraki"
            >
              ›
            </button>
            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-0.5 text-[0.68rem] font-bold text-white">
              {active + 1} / {items.length}
            </span>
          </>
        )}
      </div>
      {items.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto bg-ink p-2">
          {items.map((item, index) => (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(index)}
                className={`relative block h-14 w-20 overflow-hidden rounded-lg border-2 ${
                  index === active ? "border-amber" : "border-transparent opacity-70 hover:opacity-100"
                }`}
                aria-label={`${index + 1}. dosyayı göster`}
              >
                {item.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                ) : (
                  <>
                    <video src={item.url} preload="metadata" muted className="h-full w-full object-cover" />
                    <span className="absolute inset-0 grid place-items-center bg-black/30 text-sm text-white">
                      ▶
                    </span>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
