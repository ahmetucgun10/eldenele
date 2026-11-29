export const MAX_MEDIA_FILES = 8;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
export const MEDIA_TYPES = [...IMAGE_TYPES, ...VIDEO_TYPES];

export type MediaKind = "image" | "video";

export type UploadedMedia = {
  url: string;
  pathname: string;
  kind: MediaKind;
};

export function mediaKindFor(contentType: string): MediaKind | null {
  if (IMAGE_TYPES.includes(contentType)) return "image";
  if (VIDEO_TYPES.includes(contentType)) return "video";
  return null;
}

/** Folder each user's uploads are confined to; checked on upload and on save. */
export function userMediaPrefix(userId: number): string {
  return `ilanlar/${userId}/`;
}

export function isBlobUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

/** Parses and validates the hidden "media" fields posted by the listing form. */
export function parseMediaField(values: FormDataEntryValue[], userId: number): UploadedMedia[] {
  const prefix = userMediaPrefix(userId);
  const result: UploadedMedia[] = [];
  for (const value of values) {
    if (typeof value !== "string") continue;
    try {
      const item = JSON.parse(value) as Partial<UploadedMedia>;
      if (
        typeof item.url === "string" &&
        typeof item.pathname === "string" &&
        (item.kind === "image" || item.kind === "video") &&
        isBlobUrl(item.url) &&
        item.pathname.startsWith(prefix) &&
        new URL(item.url).pathname === `/${item.pathname}`
      ) {
        result.push({ url: item.url, pathname: item.pathname, kind: item.kind });
      }
    } catch {
      // ignore malformed entries
    }
    if (result.length >= MAX_MEDIA_FILES) break;
  }
  return result;
}
