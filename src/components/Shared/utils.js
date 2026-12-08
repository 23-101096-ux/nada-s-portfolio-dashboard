/* small helpers used by the pages */
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—");
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
export const clip = (s, n = 70) => (s && s.length > n ? s.slice(0, n).trimEnd() + "…" : s || "");

/* the website keeps its pictures in the portfolio's public folder (paths like /projects/x.jpg).
   Set VITE_SITE_URL in .env to your live website to see those pictures here. */
export const imgSrc = (u) => {
  if (!u) return "";
  if (/^(https?:|data:|blob:)/.test(u)) return u;
  const base = (process.env.REACT_APP_SITE_URL || "").replace(/\/$/, "");
  return base ? base + (u.startsWith("/") ? u : "/" + u) : u;
};

/* "" -> null so empty inputs do not store empty strings */
export const nul = (v) => (v === "" || v === undefined ? null : v);
