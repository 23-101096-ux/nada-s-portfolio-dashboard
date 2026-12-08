import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";
import { useToast } from "./Toast.jsx";

/*
  One hook for the 4 database actions of a table.
    const { rows, loading, create, update, remove, reload } = useCrud("faq", { orderBy: "order" });
*/
export function useCrud(table, { orderBy = "id", ascending = true, select = "*" } = {}) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data, error: e } = await supabase.from(table).select(select).order(orderBy, { ascending, nullsFirst: false });
    if (e) { setError(e.message); toast.error(e.message); } else { setError(null); setRows(data || []); }
    setLoading(false);
  }, [table, orderBy, ascending, select]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { reload(); }, [reload]);

  /* every action returns { data, error }; a toast tells the person what happened */
  const create = async (values) => {
    const { data, error: e } = await supabase.from(table).insert(values).select().single();
    if (e) { toast.error(e.message); return { error: e }; }
    toast.ok("Created"); await reload(); return { data };
  };
  const update = async (id, values) => {
    const { data, error: e } = await supabase.from(table).update(values).eq("id", id).select().single();
    if (e) { toast.error(e.message); return { error: e }; }
    toast.ok("Saved"); await reload(); return { data };
  };
  const remove = async (id) => {
    const { error: e } = await supabase.from(table).delete().eq("id", id);
    if (e) { toast.error(e.message); return { error: e }; }
    toast.ok("Deleted"); await reload(); return {};
  };

  return { rows, loading, error, reload, create, update, remove };
}
