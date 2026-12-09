import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (code) {
    const supabase = await supabaseServer();
    await supabase.auth.exchangeCodeForSession(code);
  }
  const next = url.searchParams.get("next") ?? "";
  const safe = /^\/(ledger|firms|brokers|traders|account|calculator|help)(\/[\w-]*)*$/.test(next) ? next : "/ledger";
  return NextResponse.redirect(new URL(safe, url.origin));
}
