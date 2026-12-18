import { useState } from "react";
import { supabase } from "../../supabaseClient";
import { toWebp } from "./imageTools";
import { uploadImage, BUCKET } from "./storage";
import { useToast } from "./Toast.jsx";

/*
  "Make pictures faster": finds every big PNG/JPG that your website uses from the Supabase bucket,
  makes a light WebP copy (same look), and points the website to the new copy.
  The old files stay in the bucket untouched, so nothing is lost.
*/
const TABLES = ["projects", "categories", "tools", "gallery_imgs", "privacy"];
const BASE = `${(process.env.REACT_APP_SUPABASE_URL || "").replace(/\/$/, "")}/storage/v1/object/public/${BUCKET}/`;
const MIN_BYTES = 120 * 1024;
/* the widest each kind of picture is ever shown on the website (pixels) */
const WIDTHS = {
  projects: { thumbnail_url: 1600, _: 2000 }, // card pictures 1600, pictures inside a project page 2000
  gallery_imgs: { _: 1400 },
  categories: { _: 1000 },
  tools: { _: 400 },
  privacy: { _: 400 },
};
const mb = (n) => (n / 1048576).toFixed(1);

const walk = (v, fn) => {
  if (typeof v === "string") return fn(v);
  if (Array.isArray(v)) return v.map((x) => walk(x, fn));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, fn)]));
  return v;
};
const isBig = (u) => u.startsWith(BASE) && /\.(png|jpe?g|webp)(\?.*)?$/i.test(u);

export default function OptimizeImages() {
  const toast = useToast();
  const [busy, setBusy] = useState("");
  const [log, setLog] = useState(null);

  const run = async () => {
    setLog(null);
    try {
      setBusy("Reading your pictures…");
      const rows = {};
      for (const t of TABLES) {
        const { data, error } = await supabase.from(t).select("*");
        if (error) throw error;
        rows[t] = data || [];
      }
      const widthOf = {}; // for every picture: the widest place it is used
      TABLES.forEach((t) => rows[t].forEach((r) => {
        Object.entries(r).forEach(([col, val]) => walk(val, (str) => {
          if (isBig(str)) { const w = (WIDTHS[t] && (WIDTHS[t][col] || WIDTHS[t]._)) || 2000; widthOf[str] = Math.max(widthOf[str] || 0, w); }
          return str;
        }));
      }));
      const list = Object.keys(widthOf);
      const map = {};
      let before = 0, after = 0, done = 0, skipped = 0, failed = 0;
      for (let i = 0; i < list.length; i++) {
        const u = list[i];
        setBusy(`Making picture ${i + 1} of ${list.length} lighter…`);
        try {
          const res = await fetch(u);
          if (!res.ok) throw new Error(res.status);
          const blob = await res.blob();
          if (blob.size < MIN_BYTES) { skipped++; continue; }
          const rel = decodeURIComponent(u.slice(BASE.length).split("?")[0]);
          const name = rel.split("/").pop().replace(/^\d{10,}-/, "");
          const folder = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "uploads";
          const file = new File([blob], name, { type: blob.type || (/\.png$/i.test(name) ? "image/png" : "image/jpeg") });
          const light = await toWebp(file, { maxWidth: widthOf[u] });
          if (light === file) { skipped++; continue; }
          const newUrl = await uploadImage(light, folder);
          map[u] = newUrl; before += blob.size; after += light.size; done++;
        } catch (e) { failed++; }
      }
      setBusy("Updating your website…");
      let changed = 0;
      for (const t of TABLES) {
        for (const r of rows[t]) {
          const patch = {};
          for (const [k, v] of Object.entries(r)) {
            const nv = walk(v, (s) => map[s] || s);
            if (JSON.stringify(nv) !== JSON.stringify(v)) patch[k] = nv;
          }
          if (Object.keys(patch).length) {
            const { error } = await supabase.from(t).update(patch).eq("id", r.id);
            if (error) failed++; else changed++;
          }
        }
      }
      setLog({ done, skipped, failed, before, after, changed });
      toast.ok(done ? `${done} pictures are lighter now` : "Nothing needed changing");
    } catch (e) {
      toast.error(e.message || "Something went wrong");
    }
    setBusy("");
  };

  return (
    <section className="card">
      <div className="card__head"><h2>Make the website faster</h2></div>
      <p className="muted" style={{ margin: "0 0 1rem" }}>
        Turns your big pictures into light WebP copies sized for where the website shows them (same look, much smaller) and points the website to them.
        New uploads are made light automatically. Your old files stay safe in Supabase.
      </p>
      <button className="btn" disabled={!!busy} onClick={run}>{busy || "Make pictures faster"}</button>
      {log && (
        <p style={{ marginTop: "1rem" }}>
          {log.done} pictures made lighter: {mb(log.before)} MB → {mb(log.after)} MB.
          {" "}{log.skipped} were already light.{log.failed ? ` ${log.failed} failed (press the button again).` : ""}
        </p>
      )}
    </section>
  );
}
