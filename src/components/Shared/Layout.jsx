import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import logo from "../../assets/logo.svg";
import { useAuth } from "./AuthContext.jsx";

/* every page of the dashboard sits inside this: the menu on the left, the page on the right.
   To add a page to the menu, add a line to NAV and a <Route> in App.jsx. */
const NAV = [
  { to: "/", label: "Overview", end: true },
  { group: "Content" },
  { to: "/projects", label: "Projects" },
  { to: "/categories", label: "Categories" },
  { to: "/tools", label: "Tools" },
  { to: "/gallery", label: "Gallery" },
  { group: "Pages" },
  { to: "/faq", label: "FAQ" },
  { to: "/privacy", label: "Privacy & Policy" },
  { to: "/links", label: "Contact & Links" },
  { group: "Inbox" },
  { to: "/messages", label: "Messages" },
];

export default function Layout() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <div className="shell">
      <button type="button" className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>☰</button>
      <aside className={`side${open ? " is-open" : ""}`} onClick={() => setOpen(false)}>
        <div className="side__brand"><img src={logo} alt="Nada Aboelnaga" /><small>Dashboard</small></div>
        <nav className="side__nav">
          {NAV.map((n, i) => n.group
            ? <p key={i} className="side__group">{n.group}</p>
            : <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `side__link${isActive ? " is-active" : ""}`}>{n.label}</NavLink>)}
        </nav>
        <div className="side__foot">
          <a className="side__link" href={process.env.REACT_APP_SITE_URL || "/"} target="_blank" rel="noreferrer">View website ↗</a>
          <p className="side__user" title={user?.email}>{user?.email}</p>
          <button type="button" className="btn btn--ghost btn--sm" onClick={signOut}>Sign out</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
    </div>
  );
}
