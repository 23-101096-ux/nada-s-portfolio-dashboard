import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

/* shows the page only to a signed-in admin, otherwise sends to the login page */
export default function ProtectedRoute({ children }) {
  const { loading, user, isAdmin, signOut } = useAuth();
  if (loading) return <div className="center">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) {
    return (
      <div className="center">
        <div className="card" style={{ maxWidth: 420 }}>
          <h1>No access</h1>
          <p className="muted">{user.email} is not an admin of this portfolio.</p>
          <button type="button" className="btn" onClick={signOut}>Sign out</button>
        </div>
      </div>
    );
  }
  return children;
}
