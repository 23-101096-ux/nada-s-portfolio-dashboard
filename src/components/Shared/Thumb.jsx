import { imgSrc } from "./utils";

/* a small picture inside a table row */
export default function Thumb({ src, alt = "", size = 44 }) {
  if (!src) return <span className="thumb thumb--empty" style={{ width: size, height: size }} />;
  return <img className="thumb" src={imgSrc(src)} alt={alt} style={{ width: size, height: size }} loading="lazy" onError={(e) => { e.currentTarget.style.opacity = 0.25; }} />;
}
