import { createClient } from "@supabase/supabase-js";

/* the same Supabase project as the portfolio website.
   The keys live in the .env file (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). */
export const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL,
  process.env.REACT_APP_SUPABASE_ANON_KEY
);
