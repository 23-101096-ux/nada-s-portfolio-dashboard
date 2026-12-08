import CrudPage from "../Shared/CrudPage.jsx";
import { fmtDateTime, clip } from "../Shared/utils";

/* what people sent from your Contact / Hire forms (table: contact_messages).
   You cannot create messages here: only read them, change the status, or delete them. */
const STATUS = [{ value: "new", label: "New" }, { value: "read", label: "Read" }, { value: "replied", label: "Replied" }, { value: "archived", label: "Archived" }];

export default function Messages() {
  return (
    <CrudPage title="Messages" subtitle="Everything people sent you from the website." table="contact_messages" noun="message"
      orderBy="created_at" ascending={false} canCreate={false} searchKeys={["name", "email", "subject", "message"]}
      onOpen={(r, crud) => { if (r.status === "new") crud.update(r.id, { status: "read" }); }}
      columns={[
        { key: "status", label: "Status", width: 100, render: (r) => <span className={`tag ${r.status === "new" ? "tag--new" : ""}`}>{r.status || "—"}</span> },
        { key: "name", label: "From", render: (r) => <><strong>{r.name}</strong><br /><span className="muted">{r.email}</span></> },
        { key: "subject", label: "Subject", render: (r) => clip(r.subject || r.service, 50) || "—" },
        { key: "message", label: "Message", render: (r) => <span className="muted">{clip(r.message, 80)}</span> },
        { key: "created_at", label: "Sent", render: (r) => fmtDateTime(r.created_at) },
      ]}
      rowActions={(r) => <a className="btn btn--ghost btn--sm" href={`mailto:${r.email}?subject=${encodeURIComponent("Re: " + (r.subject || "your message"))}`}>Reply</a>}
      fields={[
        { key: "name", label: "Name", readOnly: true },
        { key: "email", label: "Email", readOnly: true },
        { key: "subject", label: "Subject", readOnly: true },
        { key: "service", label: "Service", readOnly: true },
        { key: "timeline", label: "Timeline", readOnly: true },
        { key: "message", label: "Message", type: "textarea", rows: 8, readOnly: true },
        { key: "status", label: "Status", type: "select", options: STATUS },
      ]} />
  );
}
