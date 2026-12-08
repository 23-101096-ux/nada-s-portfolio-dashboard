import { useState } from "react";
import { imgSrc } from "./utils";

/*
  A small picture inside a table row.
  icon = true for dark line icons: they get a light lime background so they can be seen.
  light = true for colourful logos (Figma, …): a soft light-grey background.
  If the picture file does not exist, a dashed box with "?" shows instead (hover it to see the link).
*/
export default function Thumb({ src, alt = "", size = 44, icon = false, light = false }) {
  const [bad, setBad] = useState(false);
  const box = { width: size, height: size };
  if (!src) return <span className="thumb thumb--empty" style={box} />;
  if (bad) return <span className="thumb thumb--empty thumb--bad" style={box} title={`Picture not found: ${src}`}>?</span>;
  return <img className={`thumb${icon ? " thumb--icon" : ""}${light ? " thumb--light" : ""}`} src={imgSrc(src)} alt={alt} style={box} loading="lazy" onError={() => setBad(true)} />;
}
