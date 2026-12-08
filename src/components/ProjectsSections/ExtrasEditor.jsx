import { ImageField, TextField, TextArea } from "../Shared/Fields.jsx";

/*
  Extra pictures shown after the video on a project page (the extras column).
  A picture alone is just shown. Add a title (and text) to also get an info card.
*/
export default function ExtrasEditor({ value, onChange }) {
  const list = Array.isArray(value) ? value : [];
  const upd = (i, k, v) => { const a = list.map((x, n) => (n === i ? { ...x, [k]: v } : x)); onChange(a); };
  const move = (i, d) => { const a = [...list]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  return (
    <div className="extras">
      {list.map((x, i) => (
        <div className="extras__item" key={i}>
          <div className="extras__bar">
            <strong>Extra {i + 1}</strong>
            <span>
              <button type="button" className="icon-btn" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button type="button" className="icon-btn" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              <button type="button" className="icon-btn icon-btn--danger" onClick={() => onChange(list.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
            </span>
          </div>
          <div className="form">
            <ImageField label="Picture" value={x.image} onChange={(v) => upd(i, "image", v)} full />
            <TextField label="Title (optional)" value={x.title} onChange={(v) => upd(i, "title", v)} />
            <TextArea label="Text (optional)" value={x.text} rows={2} onChange={(v) => upd(i, "text", v)} />
          </div>
        </div>
      ))}
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange([...list, { image: "" }])}>+ Add a picture</button>
    </div>
  );
}
