import { useState } from "react";
import { SelectField, SwitchField, NumberField } from "../Shared/Fields.jsx";

/*
  The "Look" of a project page (the theme column).
  Colours: pick with the square, or type a hex like #d6ff32.  Leave a colour empty to use the default.
  The box at the bottom shows the raw JSON if you ever need a setting that is not listed.
*/
const COLORS = [
  ["bg", "Background"], ["panel", "Panel"], ["fg", "Text"], ["accent", "Accent"], ["ink", "Text on accent"],
  ["light", "Light section bg"], ["lfg", "Light section text"], ["lacc", "Light section accent"],
];
const hex = (v) => (/^#[0-9a-f]{6}$/i.test(v || "") ? v : "#000000");

export default function ThemeEditor({ value, onChange }) {
  const t = value && typeof value === "object" ? value : {};
  const [raw, setRaw] = useState("");
  const [rawErr, setRawErr] = useState("");
  const [showRaw, setShowRaw] = useState(false);

  const set = (k, v) => {
    const n = { ...t };
    if (v === "" || v === null || v === undefined || v === false) delete n[k]; else n[k] = v;
    onChange(Object.keys(n).length ? n : null);
  };

  return (
    <div className="theme">
      <div className="theme__colors">
        {COLORS.map(([k, label]) => (
          <div className="swatch" key={k}>
            <input type="color" value={hex(t[k])} onChange={(e) => set(k, e.target.value)} aria-label={label} />
            <div>
              <span className="field__label">{label}</span>
              <input className="input input--sm" value={t[k] || ""} placeholder="default" onChange={(e) => set(k, e.target.value.trim())} />
            </div>
          </div>
        ))}
      </div>

      <div className="form">
        <SelectField label="Page layout" value={t.layout || ""} onChange={(v) => set("layout", v)}
          options={[{ value: "", label: "Normal (cover + info)" }, { value: "visual", label: "Visual (big picture first — logos, posters, illustrations)" }]} />
        <SwitchField label="Gold frame around the pictures" value={!!t.frame} onChange={(v) => set("frame", v)} />
        <SwitchField label="Flip the cover picture" value={!!t.flip} onChange={(v) => set("flip", v)} />
        <NumberField label="Rotate cover (degrees)" value={t.rotate ?? null} onChange={(v) => set("rotate", v)} />
        <NumberField label="Zoom cover" value={t.zoom ?? null} onChange={(v) => set("zoom", v)} hint="1 = normal" />
      </div>

      <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setShowRaw(!showRaw); setRaw(JSON.stringify(t, null, 2)); setRawErr(""); }}>{showRaw ? "Hide" : "Show"} raw JSON</button>
      {showRaw && (
        <div className="field field--full" style={{ marginTop: 12 }}>
          <textarea className={`input input--area input--code${rawErr ? " is-bad" : ""}`} rows={8} value={raw} spellCheck={false}
            onChange={(e) => {
              setRaw(e.target.value);
              try { const o = JSON.parse(e.target.value || "{}"); setRawErr(""); onChange(Object.keys(o).length ? o : null); } catch (x) { setRawErr(x.message); }
            }} />
          {rawErr && <span className="field__hint field__hint--bad">{rawErr}</span>}
        </div>
      )}
    </div>
  );
}
