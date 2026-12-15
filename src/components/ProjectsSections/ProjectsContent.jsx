import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCrud } from "../Shared/useCrud";
import PageHeader from "../Shared/PageHeader.jsx";
import DataTable from "../Shared/DataTable.jsx";
import ConfirmDialog from "../Shared/ConfirmDialog.jsx";
import Thumb from "../Shared/Thumb.jsx";
import { fmtDate, clip } from "../Shared/utils";
import { supabase } from "../../supabaseClient";
import { uploadImage } from "../Shared/storage";
import { useToast } from "../Shared/Toast.jsx";

/* ---- move the website's own files (wireframes, designs, 3D models …) into Supabase storage ----
   Some projects point to files that live on the hosting ("/projects/dahan/wireframe.png").
   If the hosting can't serve them, the website shows broken pictures. This button uploads each one to
   Supabase storage and replaces the link with the real https:// link, so nothing depends on the hosting folder. */
const isLocal = (u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//");
const COLS = "id,title,wireframe_url,pattern_url,model_url,gallery,wireframes,extras";
const localOf = (r) => [r.wireframe_url, r.pattern_url, r.model_url, ...(r.gallery || []), ...(r.wireframes || []), ...(r.extras || []).map((x) => x?.image)].filter(isLocal);

function MoveFiles({ onDone }) {
  const toast = useToast();
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(null);
  const refresh = async () => {
    const { data } = await supabase.from("projects").select(COLS);
    setCount((data || []).reduce((n, r) => n + new Set(localOf(r)).size, 0));
  };
  useEffect(() => { refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!count) return null;

  const run = async () => {
    const { data: rows, error } = await supabase.from("projects").select(COLS);
    if (error) return toast.error(error.message);
    const moved = new Map(); // old path -> new https link (a file used twice is uploaded once)
    const total = new Set(rows.flatMap(localOf)).size;
    let n = 0, ok = 0, bad = 0;
    const move = async (path) => {
      if (!isLocal(path)) return path;
      if (moved.has(path)) return moved.get(path);
      setBusy(`${++n} / ${total}`);
      try {
        const res = await fetch(encodeURI(path));
        const blob = await res.blob();
        if (!res.ok || /text\/html/.test(blob.type)) throw new Error("file not found in this dashboard's public folder");
        const url = await uploadImage(new File([blob], path.split("/").pop(), { type: blob.type }), "project files");
        moved.set(path, url); ok++; return url;
      } catch (e) { bad++; toast.error(`${path}: ${e.message}`); return path; } // keep the old link if it failed
    };
    for (const r of rows) {
      if (!localOf(r).length) continue;
      const patch = {};
      if (isLocal(r.wireframe_url)) patch.wireframe_url = await move(r.wireframe_url);
      if (isLocal(r.pattern_url)) patch.pattern_url = await move(r.pattern_url);
      if (isLocal(r.model_url)) patch.model_url = await move(r.model_url);
      if ((r.gallery || []).some(isLocal)) { const a = []; for (const u of r.gallery) a.push(await move(u)); patch.gallery = a; }
      if ((r.wireframes || []).some(isLocal)) { const a = []; for (const u of r.wireframes) a.push(await move(u)); patch.wireframes = a; }
      if ((r.extras || []).some((x) => isLocal(x?.image))) { const a = []; for (const x of r.extras) a.push(x && isLocal(x.image) ? { ...x, image: await move(x.image) } : x); patch.extras = a; }
      const { error: e } = await supabase.from("projects").update(patch).eq("id", r.id);
      if (e) toast.error(`${r.title}: ${e.message}`);
    }
    setBusy(null);
    if (ok) toast.ok(`${ok} files moved to Supabase storage${bad ? `, ${bad} failed` : ""}`);
    await refresh(); if (onDone) onDone();
  };
  return <button type="button" className="btn" disabled={!!busy} onClick={run}>{busy ? `Moving ${busy}…` : `Move ${count} website files to Supabase`}</button>;
}

/* the list of projects. Click a row (or Edit) to open the editor, New project to add one. */
export default function Projects() {
  const nav = useNavigate();
  const crud = useCrud("projects", { orderBy: "id", ascending: false, select: "id,title,description,thumbnail_url,project_date,role,project_type,video_url,model_url,theme" });
  const [q, setQ] = useState("");
  const [deleting, setDeleting] = useState(null);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? crud.rows.filter((r) => `${r.title} ${r.role} ${r.project_type}`.toLowerCase().includes(s)) : crud.rows;
  }, [crud.rows, q]);

  const kind = (r) => (r.model_url ? "3D viewer" : r.theme?.layout === "visual" ? "Visual" : "Case study");

  const doDelete = async (r) => {
    // the link tables first, then the project itself
    await supabase.from("project_categories").delete().eq("project_id", r.id);
    await supabase.from("project_tools").delete().eq("project_id", r.id);
    const res = await crud.remove(r.id);
    if (!res.error) setDeleting(null);
  };

  return (
    <>
      <PageHeader title="Projects" subtitle={`${crud.rows.length} projects on your website`}>
        <input className="input input--search" placeholder="Search projects…" value={q} onChange={(e) => setQ(e.target.value)} />
        <MoveFiles onDone={crud.reload} />
        <button type="button" className="btn" onClick={() => nav("/projects/new")}>+ New project</button>
      </PageHeader>
      <DataTable loading={crud.loading} rows={rows} onRowClick={(r) => nav(`/projects/${r.id}`)} empty="No projects yet."
        columns={[
          { key: "thumbnail_url", label: "", width: 64, render: (r) => <Thumb src={r.thumbnail_url} size={48} /> },
          { key: "title", label: "Title", render: (r) => <strong>{r.title}</strong> },
          { key: "role", label: "Role", render: (r) => clip(r.role, 40) || "—" },
          { key: "kind", label: "Page type", render: (r) => <span className="tag">{kind(r)}</span> },
          { key: "project_date", label: "Date", render: (r) => fmtDate(r.project_date) },
          { key: "id", label: "ID", width: 60 },
        ]}
        actions={(r) => (
          <div className="rowact">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => nav(`/projects/${r.id}`)}>Edit</button>
            <button type="button" className="btn btn--ghost btn--sm btn--dangertext" onClick={() => setDeleting(r)}>Delete</button>
          </div>
        )} />
      {deleting && <ConfirmDialog title="Delete this project?" text={`“${deleting.title}” and its links to categories and tools will be removed for good.`} onCancel={() => setDeleting(null)} onConfirm={() => doDelete(deleting)} />}
    </>
  );
}
