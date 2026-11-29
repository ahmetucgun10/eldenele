"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useRef, useState } from "react";
import {
  MAX_IMAGE_BYTES,
  MAX_MEDIA_FILES,
  MAX_VIDEO_BYTES,
  MEDIA_TYPES,
  mediaKindFor,
  userMediaPrefix,
  type UploadedMedia,
} from "@/lib/media";

type Item = {
  id: string;
  name: string;
  kind: "image" | "video";
  preview: string;
  progress: number;
  status: "uploading" | "done" | "error";
  error?: string;
  media?: UploadedMedia;
};

function safeName(name: string): string {
  const cleaned = name
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .slice(-80);
  return cleaned || "dosya";
}

export function MediaUploader({
  userId,
  onBusyChange,
}: {
  userId: number;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const update = (id: string, patch: Partial<Item>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const busy = items.some((item) => item.status === "uploading");
  useEffect(() => {
    onBusyChange?.(busy);
  }, [busy, onBusyChange]);

  async function startUpload(file: File, item: Item) {
    try {
      const blob = await upload(`${userMediaPrefix(userId)}${safeName(file.name)}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        contentType: file.type,
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => update(item.id, { progress: Math.round(percentage) }),
      });
      update(item.id, {
        status: "done",
        progress: 100,
        media: { url: blob.url, pathname: blob.pathname, kind: item.kind },
      });
    } catch (error) {
      update(item.id, {
        status: "error",
        error: error instanceof Error ? error.message : "Yüklenemedi",
      });
    }
  }

  function onFiles(fileList: FileList | null) {
    if (!fileList) return;
    setNotice(null);
    const room = MAX_MEDIA_FILES - items.filter((item) => item.status !== "error").length;
    const files = Array.from(fileList);
    if (files.length > room) {
      setNotice(`En fazla ${MAX_MEDIA_FILES} dosya ekleyebilirsin.`);
    }
    const accepted: Array<{ file: File; item: Item }> = [];
    for (const file of files.slice(0, Math.max(room, 0))) {
      const kind = mediaKindFor(file.type);
      if (!kind) {
        setNotice("Yalnızca JPG, PNG, WEBP, GIF fotoğraf ve MP4, WEBM, MOV video yüklenebilir.");
        continue;
      }
      const limit = kind === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
      if (file.size > limit) {
        setNotice(
          kind === "image"
            ? "Fotoğraflar en fazla 10 MB olabilir."
            : "Videolar en fazla 100 MB olabilir.",
        );
        continue;
      }
      accepted.push({
        file,
        item: {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          name: file.name,
          kind,
          preview: URL.createObjectURL(file),
          progress: 0,
          status: "uploading",
        },
      });
    }
    if (accepted.length) {
      setItems((current) => [...current, ...accepted.map((entry) => entry.item)]);
      accepted.forEach(({ file, item }) => void startUpload(file, item));
    }
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(id: string) {
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return current.filter((item) => item.id !== id);
    });
  }

  const activeCount = items.filter((item) => item.status !== "error").length;

  return (
    <div>
      <span className="field-label">
        Fotoğraf ve video{" "}
        <span className="font-normal text-ink-soft">
          (isteğe bağlı · en fazla {MAX_MEDIA_FILES} dosya)
        </span>
      </span>

      {items.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-black/10 bg-cream-deep"
            >
              {item.kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.preview} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <video src={item.preview} className="h-full w-full object-cover" muted playsInline />
              )}
              {item.kind === "video" && (
                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[0.6rem] font-bold text-white">
                  ▶ Video
                </span>
              )}
              {index === 0 && item.status !== "error" && (
                <span className="absolute bottom-1.5 left-1.5 rounded-full bg-forest px-1.5 py-0.5 text-[0.6rem] font-bold text-white">
                  Kapak
                </span>
              )}
              {item.status === "uploading" && (
                <div className="absolute inset-x-0 bottom-0 h-1.5 bg-black/20">
                  <div className="h-full bg-amber transition-all" style={{ width: `${item.progress}%` }} />
                </div>
              )}
              {item.status === "error" && (
                <div className="absolute inset-0 grid place-items-center bg-clay/80 p-1 text-center text-[0.62rem] font-semibold text-white">
                  {item.error ?? "Yüklenemedi"}
                </div>
              )}
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-xs font-bold text-white hover:bg-black/80"
                aria-label={`${item.name} dosyasını kaldır`}
              >
                ✕
              </button>
              {item.media && <input type="hidden" name="media" value={JSON.stringify(item.media)} />}
            </li>
          ))}
        </ul>
      )}

      {activeCount < MAX_MEDIA_FILES && (
        <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-black/15 bg-white/60 px-4 py-6 text-center transition hover:border-forest hover:bg-mint/40">
          <span className="text-2xl" aria-hidden="true">
            📷
          </span>
          <span className="text-[0.86rem] font-semibold text-ink">Fotoğraf veya video ekle</span>
          <span className="text-[0.72rem] text-ink-soft">
            Fotoğraf en fazla 10 MB, video en fazla 100 MB. İlk dosya kapak olur.
          </span>
          <input
            ref={inputRef}
            type="file"
            accept={MEDIA_TYPES.join(",")}
            multiple
            className="sr-only"
            onChange={(event) => onFiles(event.target.files)}
          />
        </label>
      )}

      {notice && <p className="mt-1.5 text-[0.74rem] font-medium text-clay">{notice}</p>}
      <p className="mt-1.5 text-[0.72rem] text-ink-soft">
        Yüzü, plakayı veya ev adresini gösteren görüntüler paylaşmamaya özen göster.
      </p>
    </div>
  );
}
