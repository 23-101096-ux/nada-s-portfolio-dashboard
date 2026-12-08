import { useState } from "react";
import { imgSrc } from "./utils";
import UploadButton from "./UploadButton";

/* form inputs. Every one takes:  label, value, onChange(newValue), hint?  */
const Wrap = ({ label, hint, children, full }) => (
  <label className={`field${full ? " field--full" : ""}`}>
    <span className="field__label">{label}</span>
    {children}
    {hint && <span className="field__hint">{hint}</span>}
  </label>
);

export const TextField = ({ label, value, onChange, hint, placeholder, type = "text", readOnly, full }) => (
  <Wrap label={label} hint={hint} full={full}>
    <input className="input" type={type} value={value ?? ""} placeholder={placeholder} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
  </Wrap>
);

export const NumberField = ({ label, value, onChange, hint, full }) => (
  <Wrap label={label} hint={hint} full={full}>
    <input className="input" type="number" value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} />
  </Wrap>
);

export const TextArea = ({ label, value, onChange, hint, rows = 4, readOnly, full = true }) => (
  <Wrap label={label} hint={hint} full={full}>
    <textarea className="input input--area" rows={rows} value={value ?? ""} readOnly={readOnly} onChange={(e) => onChange(e.target.value)} />
  </Wrap>
);

export const SelectField = ({ label, value, onChange, options, hint, full }) => (
  <Wrap label={label} hint={hint} full={full}>
    <select className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
      {options.map((o) => { const v = typeof o === "string" ? o : o.value; const l = typeof o === "string" ? o || "—" : o.label; return <option key={v} value={v}>{l}</option>; })}
    </select>
  </Wrap>
);

export const SwitchField = ({ label, value, onChange, hint }) => (
  <div className="field field--switch">
    <button type="button" role="switch" aria-checked={!!value} className={`switch${value ? " is-on" : ""}`} onClick={() => onChange(!value)}><i /></button>
    <span className="field__label">{label}</span>
    {hint && <span className="field__hint">{hint}</span>}
  </div>
);

/* a link/path to a picture with a live preview */
export const ImageField = ({ label, value, onChange, hint = "Upload a picture, or paste a link (https://…) or a path from the website's public folder (/projects/x.jpg)", full, folder = "uploads" }) => (
  <Wrap label={label} hint={hint} full={full}>
    <div className="imgfield">
      <input className="input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="https://… or /projects/…" />
      {value ? <img src={imgSrc(value)} alt="" onError={(e) => { e.currentTarget.style.opacity = 0.2; }} onLoad={(e) => { e.currentTarget.style.opacity = 1; }} /> : <span className="imgfield__empty" />}
    </div>
    <div><UploadButton folder={folder} className="btn btn--ghost btn--sm" onDone={(u) => onChange(u[0])}>Upload a picture</UploadButton></div>
  </Wrap>
);

/* a list of texts (a Postgres text[] column): add, edit, remove, move. `image` shows a preview for each line. */
export function ListField({ label, value, onChange, hint, image, placeholder = "Add a line" }) {
  const list = Array.isArray(value) ? value : [];
  const set = (a) => onChange(a);
  const move = (i, d) => { const a = [...list]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; set(a); };
  return (
    <div className="field field--full">
      <span className="field__label">{label}</span>
      <div className="list">
        {list.map((v, i) => (
          <div className="list__row" key={i}>
            {image && (v ? <img className="list__img" src={imgSrc(v)} alt="" /> : <span className="list__img" />)}
            <input className="input" value={v} placeholder={placeholder} onChange={(e) => { const a = [...list]; a[i] = e.target.value; set(a); }} />
            <button type="button" className="icon-btn" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
            <button type="button" className="icon-btn" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
            <button type="button" className="icon-btn icon-btn--danger" onClick={() => set(list.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
          </div>
        ))}
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => set([...list, ""])}>+ Add</button>
      </div>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}

/* JSON in a text box. The value is only sent up when the JSON is valid. */
export function JsonField({ label, value, onChange, hint, rows = 8 }) {
  const [text, setText] = useState(() => (value == null ? "" : JSON.stringify(value, null, 2)));
  const [err, setErr] = useState("");
  return (
    <div className="field field--full">
      <span className="field__label">{label}</span>
      <textarea className={`input input--area input--code${err ? " is-bad" : ""}`} rows={rows} value={text} spellCheck={false}
        onChange={(e) => {
          const t = e.target.value; setText(t);
          if (!t.trim()) { setErr(""); onChange(null); return; }
          try { onChange(JSON.parse(t)); setErr(""); } catch (x) { setErr("Not valid JSON yet — " + x.message); }
        }} />
      {err ? <span className="field__hint field__hint--bad">{err}</span> : hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}

/* a row of checkboxes to pick many items (used for categories and tools of a project) */
export function CheckList({ label, options, value, onChange, hint }) {
  const sel = new Set(value || []);
  const toggle = (id) => { const s = new Set(sel); s.has(id) ? s.delete(id) : s.add(id); onChange([...s]); };
  return (
    <div className="field field--full">
      <span className="field__label">{label}</span>
      <div className="checks">
        {options.length === 0 && <span className="muted">Nothing to choose from yet.</span>}
        {options.map((o) => (
          <button type="button" key={o.id} className={`chip${sel.has(o.id) ? " is-on" : ""}`} onClick={() => toggle(o.id)} aria-pressed={sel.has(o.id)}>{o.label}</button>
        ))}
      </div>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  );
}
