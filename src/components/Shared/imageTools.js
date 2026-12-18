/*
  Makes a picture light for the website without visible loss:
  PNG / JPG  →  WebP (quality 95), and nothing bigger than 2400px on its longest side.
  SVG, GIF and pictures that are already WebP are left alone. If the new file would not be
  clearly smaller, the original is kept.
*/
export const MAX_EDGE = 2400;
export const QUALITY = 0.95;

export async function toWebp(file, { maxEdge = MAX_EDGE, quality = QUALITY } = {}) {
  try {
    if (!/^image\/(png|jpe?g)$/i.test(file.type)) return file;
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxEdge / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * k));
    const h = Math.max(1, Math.round(bmp.height * k));
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    const blob = await new Promise((res) => cv.toBlob(res, "image/webp", quality));
    if (!blob || blob.type !== "image/webp" || blob.size > file.size * 0.85) return file;
    const base = file.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${base}.webp`, { type: "image/webp" });
  } catch (e) {
    return file;
  }
}
