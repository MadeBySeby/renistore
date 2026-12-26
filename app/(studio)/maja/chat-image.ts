import sharp from "sharp";

// Only fetch images from Meta's media hosts. Signed CDN URLs and response bytes
// stay out of the conversation JSON, server logs, storage and model requests.
const limit = 10 * 1024 * 1024;
function safeSource(url: URL) {
  return (
    url.protocol === "https:" &&
    !url.username &&
    !url.password &&
    !url.port &&
    /(^|\.)(?:fbcdn\.net|cdninstagram\.com|fbsbx\.com)$/.test(url.hostname)
  );
}

export async function chatImage(raw: unknown): Promise<Buffer | null> {
  if (typeof raw !== "string" || raw.length > 16384 || !URL.canParse(raw)) return null;
  const signal = AbortSignal.timeout(6500);
  let url = new URL(raw);
  for (let hop = 0; hop <= 2 && safeSource(url); hop++) {
    // Never forward credentials or follow a redirect without rechecking its destination.
    const res = await fetch(url, { redirect: "manual", cache: "no-store", signal });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      await res.body?.cancel();
      const next = res.headers.get("location");
      if (!next || !URL.canParse(next, url)) return null;
      url = new URL(next, url);
      continue;
    }
    if (
      !res.ok ||
      !res.body ||
      Number(res.headers.get("content-length")) > limit ||
      !/^image\/(?:jpe?g|png|gif|webp|avif)(?:;|$)/i.test(res.headers.get("content-type") || "")
    ) {
      await res.body?.cancel();
      return null;
    }
    const chunks: Uint8Array[] = [];
    const reader = res.body.getReader();
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    if (!size) return null;
    // Decode only raster photos, then discard metadata and bound the preview.
    const image = sharp(Buffer.concat(chunks), { limitInputPixels: 32_000_000, failOn: "error" });
    const { format } = await image.metadata();
    if (!format || !["jpeg", "png", "webp", "gif", "heif"].includes(format)) return null;
    return image
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" })
      .jpeg({ quality: 90 })
      .toBuffer();
  }
  return null;
}
