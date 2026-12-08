import CrudPage from "../Shared/CrudPage.jsx";
import { clip } from "../Shared/utils";

/* the questions of the FAQ page (table: faq). Turn "Visible" off to hide one without deleting it. */
export default function Faq() {
  return (
    <CrudPage title="FAQ" subtitle="Questions and answers on your FAQ page." table="faq" noun="question"
      orderBy="order" searchKeys={["question", "answer"]} blank={{ is_visible: true }}
      columns={[
        { key: "order", label: "#", width: 56 },
        { key: "question", label: "Question", render: (r) => <strong>{r.question}</strong> },
        { key: "answer", label: "Answer", render: (r) => <span className="muted">{clip(r.answer, 90)}</span> },
        { key: "is_visible", label: "Visible", width: 90, render: (r) => <span className={`tag ${r.is_visible ? "tag--ok" : ""}`}>{r.is_visible ? "Yes" : "Hidden"}</span> },
      ]}
      fields={[
        { key: "question", label: "Question", type: "textarea", rows: 2 },
        { key: "answer", label: "Answer", type: "textarea", rows: 6 },
        { key: "order", label: "Order", type: "number", hint: "Smaller number shows first" },
        { key: "is_visible", label: "Visible on the website", type: "switch" },
      ]} />
  );
}
