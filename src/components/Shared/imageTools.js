/*
  Makes a picture light for the website without visible loss:
  PNG / JPG  →  WebP (quality 95), and never wider than `maxWidth` pixels
  (the width the website really shows it at, so no visitor downloads pixels nobody sees).
  SVG and GIF are left alone. A WebP is only touched if it is wider than `maxWidth`.
  If the new file would not be clearly smaller, the original is kept.
*/
export const QUALITY = 0.95;
export const DEFAULT_WIDTH = 2000;

export async function toWebp(file, { maxWidth = DEFAULT_WIDTH, quality = QUALITY } = {}) {
  try {
    const isWebp = file.type === "image/webp";
    if (!isWebp && !/^image\/(png|jpe?g)$/i.test(file.type)) return file;
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxWidth / bmp.width);
    if (isWebp && k >= 0.97) { if (bmp.close) bmp.close(); return file; } // already light and small enough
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
