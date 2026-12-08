import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCrud } from "../Shared/useCrud";
import PageHeader from "../Shared/PageHeader.jsx";
import DataTable from "../Shared/DataTable.jsx";
import ConfirmDialog from "../Shared/ConfirmDialog.jsx";
import Thumb from "../Shared/Thumb.jsx";
import { fmtDate, clip } from "../Shared/utils";
import { supabase } from "../../supabaseClient";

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
