import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../supabaseClient";
import OptimizeImages from "../Shared/OptimizeImages.jsx";
import PageHeader from "../Shared/PageHeader.jsx";
import StatCard from "../Shared/StatCard.jsx";
import { fmtDateTime, clip } from "../Shared/utils";

/* the first page: how many of everything, and the newest messages */
const TABLES = [
  { table: "projects", label: "Projects", to: "/projects" },
  { table: "categories", label: "Categories", to: "/categories" },
  { table: "tools", label: "Tools", to: "/tools" },
  { table: "gallery_imgs", label: "Gallery pictures", to: "/gallery" },
  { table: "faq", label: "FAQ questions", to: "/faq" },
  { table: "privacy", label: "Privacy sections", to: "/privacy" },
];

export default function Overview() {
  const [counts, setCounts] = useState({});
  const [msgs, setMsgs] = useState(null);

  useEffect(() => {
    TABLES.forEach(async (t) => {
      const { count } = await supabase.from(t.table).select("*", { count: "exact", head: true });
      setCounts((c) => ({ ...c, [t.table]: count }));
    });
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(5).then(({ data }) => setMsgs(data || []));
  }, []);

  const unread = msgs ? msgs.filter((m) => m.status === "new").length : null;

  return (
    <>
      <PageHeader title="Overview" subtitle="Everything on your portfolio in one place." />
      <section className="stats">
        {TABLES.map((t) => <StatCard key={t.table} label={t.label} value={counts[t.table]} to={t.to} />)}
        <StatCard label="New messages" value={unread} to="/messages" hint="in the latest 5" />
      </section>

      <OptimizeImages />

      <section className="card">
        <div className="card__head"><h2>Latest messages</h2><Link to="/messages" className="link">See all →</Link></div>
        {msgs === null ? <div className="state">Loading…</div> : msgs.length === 0 ? <div className="state">No messages yet.</div> : (
          <ul className="feed">
            {msgs.map((m) => (
              <li key={m.id} className={m.status === "new" ? "is-new" : ""}>
                <div><strong>{m.name || "Someone"}</strong> <span className="muted">{m.email}</span></div>
                <p>{clip(m.subject || m.message, 110)}</p>
                <small className="muted">{fmtDateTime(m.created_at)}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
