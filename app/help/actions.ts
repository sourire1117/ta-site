"use server";
import { supabaseServer } from "@/lib/supabase/server";

const KINDS = ["member", "kol", "trader", "firm"];

export async function sendMessage(m: { kind: string; email: string; body: string; website: string }) {
  if (m.website) return { ok: true }; // 機器人填了隱藏欄位，假裝成功
  if (!KINDS.includes(m.kind)) return { error: "類型錯誤" };
  const email = m.email.trim().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Email 格式不對" };
  const body = m.body.trim().slice(0, 2000);
  if (body.length < 5) return { error: "內容太短" };
  const supabase = await supabaseServer();
  const { error } = await supabase.from("contact_messages").insert({ kind: m.kind, email, body });
  return error ? { error: "送出失敗，請稍後再試" } : { ok: true };
}
