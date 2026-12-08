import CrudPage from "../Shared/CrudPage.jsx";
import Thumb from "../Shared/Thumb.jsx";
import { clip } from "../Shared/utils";

/* the sections of the Privacy & Policy page (table: privacy) */
export default function Privacy() {
  return (
    <CrudPage title="Privacy & Policy" subtitle="The sections of your Privacy & Policy page." table="privacy" noun="section"
      orderBy="order" searchKeys={["term", "description"]} blank={{ is_visible: true }}
      columns={[
        { key: "order", label: "#", width: 56 },
        { key: "img", label: "Icon", width: 64, render: (r) => <Thumb src={r.img} size={40} icon /> },
        { key: "term", label: "Title", render: (r) => <strong>{r.term}</strong> },
        { key: "description", label: "Text", render: (r) => <span className="muted">{clip(r.description, 90)}</span> },
        { key: "is_visible", label: "Visible", width: 90, render: (r) => <span className={`tag ${r.is_visible ? "tag--ok" : ""}`}>{r.is_visible ? "Yes" : "Hidden"}</span> },
      ]}
      fields={[
        { key: "term", label: "Title" },
        { key: "description", label: "Text", type: "textarea", rows: 5 },
        { key: "img", label: "Icon", type: "image" },
        { key: "order", label: "Order", type: "number", hint: "Smaller number shows first" },
        { key: "is_visible", label: "Visible on the website", type: "switch" },
      ]} />
  );
}
