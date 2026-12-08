/*
  A simple table.
  columns: [{ key, label, render?(row), width? }]    actions: render buttons at the end of each row
*/
export default function DataTable({ columns, rows, loading, empty = "Nothing here yet.", onRowClick, actions }) {
  if (loading) return <div className="state">Loading…</div>;
  if (!rows.length) return <div className="state">{empty}</div>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => <th key={c.key} style={c.width ? { width: c.width } : undefined}>{c.label}</th>)}
            {actions && <th className="table__act" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className={onRowClick ? "is-click" : ""} onClick={onRowClick ? () => onRowClick(r) : undefined}>
              {columns.map((c) => <td key={c.key} data-label={c.label}>{c.render ? c.render(r) : r[c.key] ?? "—"}</td>)}
              {actions && <td className="table__act" onClick={(e) => e.stopPropagation()}>{actions(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
