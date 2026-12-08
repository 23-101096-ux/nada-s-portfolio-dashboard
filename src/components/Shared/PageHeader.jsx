/* the title row at the top of every page: title, a line under it, and buttons on the right */
export default function PageHeader({ title, subtitle, children }) {
  return (
    <header className="pagehead">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="pagehead__act">{children}</div>
    </header>
  );
}
