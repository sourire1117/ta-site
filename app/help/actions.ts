"use server";
import { createTicket } from "@/lib/tickets";
import { supabaseServer } from "@/lib/supabase/server";

const KINDS = ["member", "kol", "trader", "firm", "bug"];

export async function sendMessage(m: { kind: string; email: string; body: string; website: string; files?: string[] }) {
  if (m.website) return { ok: true }; // 機器人填了隱藏欄位，假裝成功
  const { data } = await (await supabaseServer()).auth.getUser();
  if (!data.user) return { error: "請先登入再回報問題" }; // 只開放會員回報
  if (!KINDS.includes(m.kind)) return { error: "類型錯誤" };
  const email = m.email.trim().toLowerCase().slice(0, 200);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Email 格式不對" };
  const body = m.body.trim().slice(0, 2000);
  if (body.length < 5) return { error: "內容太短" };
  // 附件只接受自己上傳到 reports 空間、自己資料夾裡的檔案
  const files = (m.files ?? []).filter((p) => typeof p === "string" && p.startsWith(data.user!.id + "/") && /^[\w\-./]+$/.test(p)).slice(0, 6);
  return createTicket({ kind: m.kind, email, body, files });
}
