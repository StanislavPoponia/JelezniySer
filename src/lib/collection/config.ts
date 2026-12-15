/** Бакет Supabase Storage з фото й відео колекції. */
export const COLLECTION_BUCKET = "collection-media";

/** Найбільший розмір відео. Такий самий ліміт задано в бакеті (0004_collection.sql). */
export const MAX_VIDEO_MB = 50;

/** Дозволені формати відео та розширення файлів для них. */
export const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

export const FILE_ACCEPT = ["image/*", ...Object.keys(VIDEO_TYPES)].join(",");

/** ID відео з посилання YouTube (watch, youtu.be, shorts, embed, live). null — не схоже на YouTube. */
export function parseYouTubeId(input: string): string | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  let id: string | null = null;
  if (host === "youtu.be") {
    id = url.pathname.split("/")[1] ?? null;
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const [kind, value] = url.pathname.split("/").filter(Boolean);
    id = kind === "watch" ? url.searchParams.get("v") : ["shorts", "embed", "live"].includes(kind) ? (value ?? null) : null;
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
export const youtubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
