import { useMemo, useState } from "react";
import { useCrud } from "./useCrud";
import PageHeader from "./PageHeader.jsx";
import DataTable from "./DataTable.jsx";
import Modal from "./Modal.jsx";
import ConfirmDialog from "./ConfirmDialog.jsx";
import FormField from "./FormFields.jsx";

/*
  A whole page for one table: search, table, "New" button, edit box, delete box.
  Used by Categories, Tools, FAQ, Privacy, Gallery and Messages — each page only describes its columns and fields.

    <CrudPage title="FAQ" table="faq" orderBy="order" columns={[…]} fields={[…]} blank={{ is_visible: true }} />

  canCreate / canDelete       switch the New / Delete buttons off
  searchKeys                  which columns the search box looks in
  rowActions(row, helpers)    extra buttons in each row  (helpers = { update, reload })
  onOpen(row)                 called when a row is opened (Messages uses it to mark as read)
*/
export default function CrudPage({
  title, subtitle, table, orderBy = "id", ascending = true, columns, fields, blank = {},
  canCreate = true, canDelete = true, searchKeys = [], noun = "item", rowActions, onOpen, extraHeader,
}) {
  const crud = useCrud(table, { orderBy, ascending });
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null);   // null | { id?, values }
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s || !searchKeys.length) return crud.rows;
    return crud.rows.filter((r) => searchKeys.some((k) => String(r[k] ?? "").toLowerCase().includes(s)));
  }, [crud.rows, q, searchKeys]);

  const openNew = () => setEditing({ values: { ...blank } });
  const openEdit = (r) => { setEditing({ id: r.id, values: { ...r } }); onOpen && onOpen(r, crud); };
  const set = (k, v) => setEditing((e) => ({ ...e, values: { ...e.values, [k]: v } }));

  const clean = (values) => {
    const out = {};
    fields.forEach((f) => {
      if (f.readOnly) return;
      let v = values[f.key];
      if (f.type === "list") v = (v || []).map((x) => x.trim()).filter(Boolean);
      else if (typeof v === "string") { v = v.trim(); if (v === "") v = null; }
      out[f.key] = v === undefined ? null : v;
    });
    return out;
  };

  const save = async () => {
    setSaving(true);
    const values = clean(editing.values);
    const res = editing.id ? await crud.update(editing.id, values) : await crud.create(values);
    setSaving(false);
    if (!res.error) setEditing(null);
  };

  const cols = [...columns];
  return (
    <>
      <PageHeader title={title} subtitle={subtitle}>
        {searchKeys.length > 0 && <input className="input input--search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />}
        {typeof extraHeader === "function" ? extraHeader(crud) : extraHeader}
        {canCreate && <button type="button" className="btn" onClick={openNew}>+ New {noun}</button>}
      </PageHeader>

      <DataTable columns={cols} rows={rows} loading={crud.loading} onRowClick={openEdit}
        empty={q ? "No match for your search." : `No ${noun}s yet.`}
        actions={(r) => (
          <div className="rowact">
            {rowActions && rowActions(r, crud)}
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(r)}>{canCreate || fields.some((f) => !f.readOnly) ? "Edit" : "View"}</button>
            {canDelete && <button type="button" className="btn btn--ghost btn--sm btn--dangertext" onClick={() => setDeleting(r)}>Delete</button>}
          </div>
        )} />

      {editing && (
        <Modal title={editing.id ? `Edit ${noun}` : `New ${noun}`} onClose={() => setEditing(null)} footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button type="button" className="btn" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save"}</button>
          </>
        }>
          <div className="form">
            {fields.map((f) => <FormField key={f.key} field={f} values={editing.values} set={set} />)}
          </div>
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog title={`Delete this ${noun}?`} text={`“${deleting._label || deleting[searchKeys[0]] || deleting.title || deleting.name || deleting.id}” will be removed for good.`}
          onCancel={() => setDeleting(null)} onConfirm={async () => { const r = await crud.remove(deleting.id); if (!r.error) setDeleting(null); }} />
      )}
    </>
  );
}
