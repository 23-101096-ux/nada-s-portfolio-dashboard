import { createContext, useCallback, useContext, useRef, useState } from "react";

/* small messages in the corner:  const toast = useToast();  toast.ok("Saved");  toast.error("Oops"); */
const Ctx = createContext({ ok() {}, error() {} });
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const id = useRef(0);
  const push = useCallback((type, text) => {
    const k = ++id.current;
    setItems((a) => [...a, { k, type, text }]);
    setTimeout(() => setItems((a) => a.filter((t) => t.k !== k)), type === "error" ? 6000 : 2400);
  }, []);
  const api = useRef({ ok: (t) => push("ok", t), error: (t) => push("error", t) }).current;
  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => <div key={t.k} className={`toast toast--${t.type}`}>{t.text}</div>)}
      </div>
    </Ctx.Provider>
  );
}
