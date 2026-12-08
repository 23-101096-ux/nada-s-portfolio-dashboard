import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";

/*
  Login with the Supabase user. Only a user whose app_metadata.role is "admin" can use the dashboard
  (the database rules check the same thing, so nobody else can change data even if they try).
*/
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined = still checking

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session || null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s || null));
    return () => sub.subscription.unsubscribe();
  }, []);

  const user = session?.user || null;
  const isAdmin = user?.app_metadata?.role === "admin";
  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
  const signOut = () => supabase.auth.signOut();

  return <Ctx.Provider value={{ session, user, isAdmin, loading: session === undefined, signIn, signOut }}>{children}</Ctx.Provider>;
}
