import { useEffect } from "react";

/* a box on top of the page. Esc or a click outside closes it. */
export default function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal__box${wide ? " modal__box--wide" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal__head"><h2>{title}</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✕</button></header>
        <div className="modal__body">{children}</div>
        {footer && <footer className="modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}
