import CrudPage from "../Shared/CrudPage.jsx";

const KINDS = [
  { value: "github", label: "GitHub" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "behance", label: "Behance" },
  { value: "phone", label: "Phone number" },
  { value: "whatsapp", label: "WhatsApp number" },
  { value: "email", label: "Email" },
  { value: "other", label: "Other link" },
];

/* make a value clickable: numbers become tel:/wa.me links, emails mailto:, links stay as they are */
function href(r) {
  const v = (r.value || "").trim();
  const digits = v.replace(/[^\d]/g, "");
  if (r.kind === "phone") return `tel:+${digits.replace(/^0/, "20")}`;
  if (r.kind === "whatsapp") return `https://wa.me/${digits.replace(/^0/, "20")}`;
  if (r.kind === "email") return `mailto:${v}`;
  return v;
}

/* your social links and phone number (table: site_links). Turn "Visible" off to hide one without deleting it. */
export default function LinksContent() {
  return (
    <CrudPage title="Contact & Links" subtitle="Your GitHub, LinkedIn, Behance links and your phone number." table="site_links" noun="link"
      orderBy="order" searchKeys={["label", "value"]} blank={{ kind: "other", is_visible: true }}
      columns={[
        { key: "order", label: "#", width: 56 },
        { key: "label", label: "Name", render: (r) => <strong>{r.label}</strong> },
        { key: "value", label: "Link / number", render: (r) => (
          <a className="link link--wrap" href={href(r)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>{r.value}</a>) },
        { key: "is_visible", label: "Visible", width: 90, render: (r) => <span className={`tag ${r.is_visible ? "tag--ok" : ""}`}>{r.is_visible ? "Yes" : "Hidden"}</span> },
      ]}
      fields={[
        { key: "kind", label: "Type", type: "select", options: KINDS },
        { key: "label", label: "Name shown", type: "text", hint: "e.g. GitHub" },
        { key: "value", label: "Link or number", type: "text", full: true, hint: "Full link (https://...) or a phone number like 01212577774" },
        { key: "order", label: "Order", type: "number", hint: "Smaller number shows first" },
        { key: "is_visible", label: "Visible on the website", type: "switch" },
      ]} />
  );
}
