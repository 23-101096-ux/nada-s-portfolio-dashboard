import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import { useToast } from "../Shared/Toast.jsx";
import PageHeader from "../Shared/PageHeader.jsx";
import FormField from "../Shared/FormFields.jsx";
import { JsonField, CheckList } from "../Shared/Fields.jsx";
import ThemeEditor from "./ThemeEditor.jsx";
import ExtrasEditor from "./ExtrasEditor.jsx";
import ConfirmDialog from "../Shared/ConfirmDialog.jsx";

/*
  Create or edit ONE project (table: projects) — /projects/new  and  /projects/:id
  The inputs are grouped in cards. "Save" writes the project and its categories and tools.
*/
const BASIC = [
  { key: "title", label: "Title", full: true },
  { key: "description", label: "Description", type: "textarea", rows: 4 },
  { key: "project_type", label: "Type", hint: "Free text, e.g. Branding" },
  { key: "project_date", label: "Date", type: "date" },
  { key: "client", label: "Client" },
  { key: "role", label: "Your role" },
  { key: "tools", label: "Tools used", hint: "Words separated by commas: Blender, Three.js" },
  { key: "project_url", label: "Live website link", hint: "Leave empty to hide the button" },
  { key: "video_url", label: "Walkthrough video (YouTube link)", full: true },
];
const IMAGES = [
  { key: "thumbnail_url", label: "Cover / thumbnail", type: "image" },
  { key: "gallery", label: "Gallery pictures", type: "list", image: true },
  { key: "wireframe_url", label: "Wireframe picture", type: "image" },
  { key: "pattern_url", label: "Background pattern", type: "image" },
  { key: "wireframes", label: "Wireframe pages", type: "list", image: true },
  { key: "page_labels", label: "Page names (for the page tabs)", type: "list" },
];
const STORY = [
  { key: "objectives", label: "Objectives", type: "textarea", rows: 6, hint: "Separate points with an empty line" },
  { key: "deliverables", label: "Deliverables", type: "textarea", rows: 6, hint: "Separate points with an empty line" },
];
const BLANK = { title: "", description: "", thumbnail_url: "", gallery: [], wireframes: [], page_labels: [], theme: null, extras: null, stages: null };
const FIELD_KEYS = [...BASIC, ...IMAGES, ...STORY].map((f) => f.key).concat(["model_url", "theme", "extras", "stages"]);

const Card = ({ title, hint, children }) => (
  <section className="card">
    <div className="card__head"><h2>{title}</h2></div>
    {hint && <p className="muted card__hint">{hint}</p>}
    {children}
  </section>
);

export default function ProjectEditor() {
  const { id } = useParams();
  const isNew = !id;
  const nav = useNavigate();
  const toast = useToast();
  const [values, setValues] = useState(isNew ? BLANK : null);
  const [cats, setCats] = useState([]);
  const [tools, setTools] = useState([]);
  const [catIds, setCatIds] = useState([]);
  const [toolIds, setToolIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let off = false;
    (async () => {
      const [c, t] = await Promise.all([
        supabase.from("categories").select("id,category_name").order("category_name"),
        supabase.from("tools").select("id,name").order("name"),
      ]);
      if (off) return;
      setCats((c.data || []).map((x) => ({ id: x.id, label: x.category_name })));
      setTools((t.data || []).map((x) => ({ id: x.id, label: x.name })));
      if (isNew) return;
      const [p, pc, pt] = await Promise.all([
        supabase.from("projects").select("*").eq("id", id).maybeSingle(),
        supabase.from("project_categories").select("category_id").eq("project_id", id),
        supabase.from("project_tools").select("tool_id").eq("project_id", id),
      ]);
      if (off) return;
      if (!p.data) { setMissing(true); return; }
      setValues({ ...BLANK, ...p.data });
      setCatIds((pc.data || []).map((x) => x.category_id));
      setToolIds((pt.data || []).map((x) => x.tool_id));
    })();
    return () => { off = true; };
  }, [id, isNew]);

  // warn before leaving with unsaved changes
  useEffect(() => {
    if (!dirty) return;
    const h = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const set = (k, v) => { setValues((o) => ({ ...o, [k]: v })); setDirty(true); };
  const fieldProps = useMemo(() => ({ values, set }), [values]); // eslint-disable-line react-hooks/exhaustive-deps

  const payload = () => {
    const out = {};
    FIELD_KEYS.forEach((k) => {
      let v = values[k];
      if (Array.isArray(v) && k !== "extras" && k !== "stages") v = v.map((x) => String(x).trim()).filter(Boolean);
      if (k === "extras") v = (v || []).filter((x) => x && x.image && x.image.trim()).map((x) => { const o = { image: x.image.trim() }; if (x.title?.trim()) o.title = x.title.trim(); if (x.text?.trim()) o.text = x.text.trim(); return o; });
      if (typeof v === "string") { v = v.trim(); if (v === "") v = null; }
      if (Array.isArray(v) && v.length === 0 && (k === "extras" || k === "stages")) v = null;
      out[k] = v === undefined ? null : v;
    });
    return out;
  };

  const syncLinks = async (table, col, projectId, wanted, current) => {
    const del = current.filter((x) => !wanted.includes(x));
    const add = wanted.filter((x) => !current.includes(x));
    if (del.length) { const { error } = await supabase.from(table).delete().eq("project_id", projectId).in(col, del); if (error) throw error; }
    if (add.length) { const { error } = await supabase.from(table).insert(add.map((x) => ({ project_id: projectId, [col]: x }))); if (error) throw error; }
  };

  const save = async () => {
    if (!values.title?.trim()) { toast.error("Please write a title first."); return; }
    setSaving(true);
    try {
      const body = payload();
      let pid = id ? Number(id) : null;
      if (pid) {
        const { error } = await supabase.from("projects").update(body).eq("id", pid);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("projects").insert(body).select("id").single();
        if (error) throw error;
        pid = data.id;
      }
      const [oc, ot] = await Promise.all([
        supabase.from("project_categories").select("category_id").eq("project_id", pid),
        supabase.from("project_tools").select("tool_id").eq("project_id", pid),
      ]);
      await syncLinks("project_categories", "category_id", pid, catIds, (oc.data || []).map((x) => x.category_id));
      await syncLinks("project_tools", "tool_id", pid, toolIds, (ot.data || []).map((x) => x.tool_id));
      toast.ok("Project saved");
      setDirty(false);
      if (isNew) nav(`/projects/${pid}`, { replace: true });
    } catch (e) {
      toast.error(e.message || "Could not save");
    }
    setSaving(false);
  };

  const remove = async () => {
    await supabase.from("project_categories").delete().eq("project_id", id);
    await supabase.from("project_tools").delete().eq("project_id", id);
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.ok("Project deleted"); setDirty(false); nav("/projects", { replace: true });
  };

  if (missing) return <div className="state">This project does not exist. <Link to="/projects" className="link">Back to projects</Link></div>;
  if (!values) return <div className="state">Loading…</div>;

  const F = (list) => <div className="form">{list.map((f) => <FormField key={f.key} field={f} {...fieldProps} />)}</div>;

  return (
    <>
      <PageHeader title={isNew ? "New project" : values.title || "Project"} subtitle={isNew ? "Fill the cards below, then press Save." : `Project #${id}`}>
        <Link to="/projects" className="btn btn--ghost">← All projects</Link>
        {!isNew && <a className="btn btn--ghost" href={`${process.env.REACT_APP_SITE_URL || ""}/projects/${id}`} target="_blank" rel="noreferrer">View page ↗</a>}
      </PageHeader>

      <Card title="Basics">{F(BASIC)}</Card>
      <Card title="Pictures">{F(IMAGES)}</Card>
      <Card title="Story" hint="Shown in the Objectives and Deliverables section.">{F(STORY)}</Card>
      <Card title="Categories & tools" hint="Used by the website filters and the Skills page.">
        <div className="form">
          <CheckList label="Categories" options={cats} value={catIds} onChange={(v) => { setCatIds(v); setDirty(true); }} />
          <CheckList label="Tools" options={tools} value={toolIds} onChange={(v) => { setToolIds(v); setDirty(true); }} />
        </div>
      </Card>
      <Card title="Look of the page" hint="Colours and layout of this project's page."><ThemeEditor value={values.theme} onChange={(v) => set("theme", v)} /></Card>
      <Card title="Extra pictures" hint="Pictures shown after the video (mockups, posters, …)."><ExtrasEditor value={values.extras} onChange={(v) => set("extras", v)} /></Card>
      <Card title="3D model" hint="Only for projects shown in the 3D viewer. Leave empty for normal projects.">
        <div className="form">
          <FormField field={{ key: "model_url", label: "Model file (.glb)", hint: "e.g. /projects/bottle/bottle.glb", full: true }} {...fieldProps} />
          <JsonField label="Stages (JSON)" value={values.stages} onChange={(v) => set("stages", v)} hint="The list of build stages shown under the model." />
        </div>
      </Card>

      <div className="savebar">
        <span className="muted">{dirty ? "You have unsaved changes" : "All saved"}</span>
        <div>
          {!isNew && <button type="button" className="btn btn--ghost btn--dangertext" onClick={() => setConfirmDel(true)}>Delete project</button>}
          <button type="button" className="btn" disabled={saving || (!dirty && !isNew)} onClick={save}>{saving ? "Saving…" : "Save project"}</button>
        </div>
      </div>

      {confirmDel && <ConfirmDialog title="Delete this project?" text={`“${values.title}” will be removed for good.`} onCancel={() => setConfirmDel(false)} onConfirm={remove} />}
    </>
  );
}
