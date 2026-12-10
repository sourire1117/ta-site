"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export async function resolveTicket(f: FormData) {
  const t = String(f.get("t") ?? "");
  let ok = false;
  if (/^[0-9a-f-]{36}$/i.test(t)) {
    const supabase = await supabaseServer();
    const { data } = await supabase.rpc("resolve_ticket", { p_token: t });
    ok = data === true;
  }
  const who = String(f.get("who") ?? "").slice(0, 120);
  redirect(`/support/resolve?done=${ok ? 1 : 0}${who ? `&who=${encodeURIComponent(who)}` : ""}`);
}
