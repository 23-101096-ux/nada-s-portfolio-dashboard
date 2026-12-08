import { useState } from "react";
import { Navigate } from "react-router-dom";
import logo from "../../assets/logo.svg";
import { useAuth } from "../Shared/AuthContext.jsx";

/* sign in with the admin email + password (the user you made in Supabase → Authentication) */
export default function Login() {
  const { user, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr("");
    const { error } = await signIn(email.trim(), password);
    if (error) setErr(error.message);
    setBusy(false);
  };

  return (
    <div className="center">
      <form className="card login" onSubmit={submit}>
        <div className="login__brand"><img src={logo} alt="Nada Aboelnaga" /><small>Dashboard</small></div>
        <label className="field"><span className="field__label">Email</span>
          <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        </label>
        <label className="field"><span className="field__label">Password</span>
          <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {err && <p className="field__hint field__hint--bad">{err}</p>}
        <button className="btn btn--block" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
