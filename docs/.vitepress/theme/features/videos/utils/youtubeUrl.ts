const YOUTUBE_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function extractYoutubeId(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (YOUTUBE_ID_PATTERN.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();

    if (host === "youtu.be" || host === "www.youtu.be") {
      const candidate = url.pathname.replace(/^\/+/, "").split("/")[0] ?? "";
      return YOUTUBE_ID_PATTERN.test(candidate) ? candidate : null;
    }

    if (
      host.endsWith("youtube.com") ||
      host.endsWith("youtube-nocookie.com")
    ) {
      const vParam = url.searchParams.get("v");
      if (vParam && YOUTUBE_ID_PATTERN.test(vParam)) return vParam;

      const segments = url.pathname.replace(/^\/+/, "").split("/");
      if (
        (segments[0] === "embed" ||
          segments[0] === "shorts" ||
          segments[0] === "live") &&
        segments[1] &&
        YOUTUBE_ID_PATTERN.test(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYoutubeEmbedUrl(videoId: string): string | null {
  const id = extractYoutubeId(videoId);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

export function buildYoutubeThumbUrl(videoId: string): string | null {
  const id = extractYoutubeId(videoId);
  if (!id) return null;
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function buildYoutubeWatchUrl(videoId: string): string | null {
  const id = extractYoutubeId(videoId);
  if (!id) return null;
  return `https://www.youtube.com/watch?v=${id}`;
}
