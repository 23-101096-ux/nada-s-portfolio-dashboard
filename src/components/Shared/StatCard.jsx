import { Link } from "react-router-dom";

/* a number card on the Overview page */
export default function StatCard({ label, value, to, hint }) {
  const body = (
    <>
      <span className="stat__value">{value ?? "—"}</span>
      <span className="stat__label">{label}</span>
      {hint && <span className="stat__hint">{hint}</span>}
    </>
  );
  return to ? <Link to={to} className="stat">{body}</Link> : <div className="stat">{body}</div>;
}
