import "server-only";
import { headers } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

// 客服信：存進 contact_messages，並用 Resend 寄到站長 Gmail（Reply-To 設成會員的 Email，直接在 Gmail 按回覆就好）
// 規則：同一個 Email（或同一個登入帳號）同時只能有一封「處理中」的信；站長在信裡按「標記已解決」後才能再寄。
export const SUPPORT_EMAIL = "taansupport@gmail.com";
const KIND_LABEL: Record<string, string> = { member: "一般會員", kol: "KOL 合作", trader: "出金證明／交易員認證", firm: "PropFirm／券商合作", bug: "網站錯誤回報" };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function createTicket(t: { kind: string; email: string; body: string; files?: string[] }) {
  const supabase = await supabaseServer();
  const token = crypto.randomUUID();
  const { error } = await supabase.from("contact_messages").insert({ kind: t.kind, email: t.email, body: t.body, resolve_token: token, attachments: t.files ?? [] });
  if (error) {
    if (error.code === "23505") return { error: "你已經有一封問題正在處理中，我們回覆並結案後才能再寄下一封，請耐心等候 🙏" };
    return { error: "送出失敗，請稍後再試" };
  }
  // 附件：產生 7 天有效的私密連結放進信裡（檔案本身不公開）
  const links: string[] = [];
  for (const p of t.files ?? []) {
    const { data } = await supabase.storage.from("reports").createSignedUrl(p, 7 * 24 * 3600);
    if (data?.signedUrl) links.push(data.signedUrl);
  }
  await mailOwner({ ...t, links }, token).catch(() => {}); // 寄信失敗也不影響（信件仍存在資料庫）
  return { ok: true };
}

async function mailOwner(t: { kind: string; email: string; body: string; files?: string[]; links?: string[] }, token: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const link = `${origin}/support/resolve?t=${token}`;
  const kind = KIND_LABEL[t.kind] ?? t.kind;
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1f2733">
<p><b>類型：</b>${esc(kind)}<br><b>會員 Email：</b>${esc(t.email)}<br><b>時間：</b>${new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}</p>
<div style="white-space:pre-wrap;background:#f6f8fb;border-radius:10px;padding:14px">${esc(t.body)}</div>${t.files?.length ? `<p><b>附件（${t.files.length} 個）：</b><br>${(t.links?.length ? t.links : []).map((l, i) => `<a href="${esc(l)}">附件 ${i + 1}</a>`).join("<br>") || "請到 Supabase › Storage › reports 查看"}<br><span style="color:#8a94a3;font-size:12px">連結 7 天內有效；也可以到 Supabase › Storage › reports 查看：${t.files.map(esc).join("、")}</span></p>` : ""}
<p style="margin-top:18px">直接按「回覆」就會寄給這位會員。處理完後請按下面按鈕結案，對方才能再寄下一封：</p>
<p><a href="${link}" style="display:inline-block;background:#4f7fd9;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">標記為已解決</a></p></div>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "TA Support <onboarding@resend.dev>",
      to: [SUPPORT_EMAIL],
      reply_to: t.email,
      subject: `【TA 客服】${kind}｜${t.email}`,
      html,
    }),
  });
}

// 論壇檢舉：寄信給站長（被檢舉的內容會先自動隱藏）
export async function mailReport(r: { postId?: number; commentId?: number; reason: string; reporter: string; token?: string | null }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const what = r.postId ? `文章 #${r.postId}` : `留言 #${r.commentId}`;
  const link = r.postId ? `${origin}/traders/post/${r.postId}` : `${origin}/traders`;
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1f2733">
<p><b>檢舉對象：</b>${esc(what)}<br><b>原因：</b>${esc(r.reason)}<br><b>檢舉人：</b>${esc(r.reporter)}<br><b>時間：</b>${new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}</p>
<p>內容目前<b>仍然公開</b>，請先看過再決定：</p>
<p><a href="${link}" style="display:inline-block;background:#4f7fd9;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;margin-right:8px">查看內容</a>${r.token ? `<a href="${origin}/support/report?t=${r.token}&a=delete" style="display:inline-block;background:#e5484d;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;margin-right:8px">確認刪除</a><a href="${origin}/support/report?t=${r.token}&a=keep" style="display:inline-block;background:#8a94a3;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">沒問題，保留</a>` : ""}</p></div>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.RESEND_FROM ?? "TA Support <onboarding@resend.dev>", to: [SUPPORT_EMAIL], subject: `【TA 檢舉】${what}｜${r.reason.slice(0, 30)}`, html }),
  });
}
