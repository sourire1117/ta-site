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
  await supabase.rpc("close_stale_tickets"); // 官方回覆後 48 小時沒回信的，先自動結案
  const { error } = await supabase.from("contact_messages").insert({ kind: t.kind, email: t.email, body: t.body, resolve_token: token, attachments: t.files ?? [] });
  if (error) {
    if (error.code === "23505") return { error: "你已經有一封問題正在處理中，我們回覆並結案後才能再寄下一封，請耐心等候 🙏" };
    return { error: "送出失敗，請稍後再試" };
  }
  // 附件：產生 7 天有效的私密連結放進信裡（檔案本身不公開）
  // 附件：直接夾進客服信（總共 30MB 內），太大的改給 7 天有效的私密連結
  const links: string[] = [], attachments: { filename: string; content: string }[] = [];
  let total = 0;
  for (const p of t.files ?? []) {
    const { data: blob } = await supabase.storage.from("reports").download(p);
    if (blob && total + blob.size <= 30 * 1024 * 1024) {
      total += blob.size;
      attachments.push({ filename: p.split("/").pop() || "attachment", content: Buffer.from(await blob.arrayBuffer()).toString("base64") });
    } else {
      const { data } = await supabase.storage.from("reports").createSignedUrl(p, 7 * 24 * 3600);
      if (data?.signedUrl) links.push(data.signedUrl);
    }
  }
  await mailOwner({ ...t, links, attachments }, token).catch(() => {}); // 寄信失敗也不影響（信件仍存在資料庫）
  return { ok: true };
}

async function mailOwner(t: { kind: string; email: string; body: string; files?: string[]; links?: string[]; attachments?: { filename: string; content: string }[] }, token: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const kind = KIND_LABEL[t.kind] ?? t.kind;
  // 結案連結帶上會員 Email、類型、時間、內容開頭，結案頁會顯示出來，避免按錯人
  const link = `${origin}/support/resolve?t=${token}&who=${encodeURIComponent(t.email)}&k=${encodeURIComponent(kind)}&at=${encodeURIComponent(new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }))}&s=${encodeURIComponent(t.body.slice(0, 60))}`;
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.6;color:#1f2733">
<p><b>類型：</b>${esc(kind)}<br><b>會員 Email：</b>${esc(t.email)}<br><b>時間：</b>${new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" })}</p>
<div style="white-space:pre-wrap;background:#f6f8fb;border-radius:10px;padding:14px">${esc(t.body)}</div>${t.files?.length ? `<p><b>附件（${t.files.length} 個）：</b>${t.attachments?.length ? `已夾在這封信裡（${t.attachments.length} 個）` : ""}${t.links?.length ? `<br>檔案太大沒辦法夾進信裡，請點連結下載（7 天內有效）：<br>${t.links.map((l, i) => `<a href="${esc(l)}">附件 ${i + 1}</a>`).join("<br>")}` : ""}${!t.attachments?.length && !t.links?.length ? "請到 Supabase › Storage › reports 查看" : ""}</p>` : ""}
<p style="margin-top:18px">直接按「回覆」就會寄給這位會員。處理完後請按下面按鈕結案，對方才能再寄下一封：</p>
<p><a href="${link}" style="display:inline-block;background:#4f7fd9;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none">標記為已解決：${esc(t.email)}</a></p></div>`;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.RESEND_FROM ?? "TA Support <onboarding@resend.dev>",
      to: [SUPPORT_EMAIL],
      reply_to: t.email,
      subject: `【TA 客服】${kind}｜${t.email}`,
      html,
      ...(t.attachments?.length ? { attachments: t.attachments } : {}),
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

// 管理員從網站回覆客服信：用 support@tapropfirm.com 寄給會員，會員再回信會回到站長 Gmail
export async function mailReply(to: string, kind: string, original: string, reply: string, resolved: boolean) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const label = KIND_LABEL[kind] ?? kind;
  const html = `<div style="font-family:sans-serif;font-size:15px;line-height:1.7;color:#1f2733">
<div style="white-space:pre-wrap">${esc(reply)}</div>
<p style="margin-top:22px;color:#6b7486;font-size:13px">${resolved ? "這個問題已經結案，之後有新問題歡迎再到網站右下角的客服寄訊息給我們" : "直接回覆這封信就可以繼續跟我們聯絡。<b>48 小時內沒有收到你的回覆，會視為問題已解決</b>"}</p>
<hr style="border:0;border-top:1px solid #e6e9f0;margin:18px 0">
<p style="color:#8a94a3;font-size:12px;margin:0 0 6px">你原本的問題（${esc(label)}）：</p>
<div style="white-space:pre-wrap;color:#8a94a3;font-size:13px;border-left:3px solid #e6e9f0;padding-left:12px">${esc(original)}</div>
<p style="margin-top:22px;color:#14264d;font-weight:600">TA PropFirm 交易助教<br><a href="https://www.tapropfirm.com" style="color:#3b6fd8;font-weight:400">www.tapropfirm.com</a></p>
</div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.RESEND_FROM ?? "TA Support <onboarding@resend.dev>", to: [to], reply_to: SUPPORT_EMAIL, subject: `【TA 客服】回覆：${label}`, html }),
  }).catch(() => null);
  return !!r?.ok;
}
