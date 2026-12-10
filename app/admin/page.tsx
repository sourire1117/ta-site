import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { ReportActions, UnbanButton } from "./AdminActions";

export const metadata = { title: "站長後台 · TA PropFirm 交易助教", robots: { index: false } };
export const dynamic = "force-dynamic";

type Rep = { id: number; created_at: string; reason: string | null; status: string; post_id: number | null; comment_id: number | null; title: string | null; body: string | null; author_id: string | null; author_name: string | null; reporter_email: string | null; banned: boolean };
type Ban = { user_id: string; name: string; email: string; reason: string | null; created_at: string };
const STATUS: Record<string, string> = { open: "待處理", deleted: "已刪除", kept: "已保留" };
const t = (iso: string) => new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });

// 站長後台：只有 site_admins 名單裡的帳號看得到（其他人顯示找不到頁面）
export default async function Admin() {
  const supabase = await supabaseServer();
  const { data: isAdmin } = await supabase.rpc("is_site_admin");
  if (!isAdmin) notFound();
  const [{ data: reps }, { data: bans }] = await Promise.all([supabase.rpc("admin_reports"), supabase.rpc("admin_bans")]);
  const list = (reps ?? []) as Rep[], banList = (bans ?? []) as Ban[];
  const open = list.filter((r) => r.status === "open").length;
  return (
    <main>
      <div className="hero"><div className="wrap"><h1>站長後台</h1><p>檢舉處理、刪除內容、禁言帳號 · 待處理 {open} 則</p></div></div>
      <div className="wrap band" style={{ maxWidth: 980 }}>
        <section>
          <h2 className="sec-h">檢舉</h2>
          {list.length ? (
            <div style={{ display: "grid", gap: 12 }}>
              {list.map((r) => (
                <article key={r.id} className={"card adm-rep" + (r.status === "open" ? " is-open" : "")}>
                  <div className="adm-top">
                    <span className={"pill adm-st st-" + r.status}>{STATUS[r.status] ?? r.status}</span>
                    <b>{r.comment_id ? "留言" : "文章"}</b>
                    {r.title ? <span className="mut">「{r.title}」</span> : null}
                    <span className="mut" style={{ marginLeft: "auto", fontSize: 12 }}>{t(r.created_at)}</span>
                  </div>
                  <p className="adm-body">{r.body ?? "（內容已刪除）"}</p>
                  <div className="adm-meta">
                    <span>作者：<b>{r.author_name ?? "—"}</b>{r.banned ? <span className="adm-banned">已禁言</span> : null}</span>
                    <span>原因：<b className="neg">{r.reason ?? "未填"}</b></span>
                    <span className="mut">檢舉人：{r.reporter_email ?? "—"}</span>
                    {r.post_id ? <a href={`/traders/post/${r.post_id}`} target="_blank" rel="noopener noreferrer">查看文章</a> : null}
                  </div>
                  {r.author_id ? <ReportActions id={r.id} banned={r.banned} open={r.status === "open"} /> : null}
                </article>
              ))}
            </div>
          ) : <div className="card mut">目前沒有檢舉</div>}
        </section>
        <section style={{ marginTop: 30 }}>
          <h2 className="sec-h">禁言名單</h2>
          {banList.length ? (
            <div className="card scroll"><table><thead><tr><th>帳號</th><th>Email</th><th>原因</th><th>時間</th><th></th></tr></thead>
              <tbody>{banList.map((b) => <tr key={b.user_id}><td>{b.name}</td><td className="mut">{b.email}</td><td>{b.reason}</td><td className="mut">{t(b.created_at)}</td><td><UnbanButton userId={b.user_id} /></td></tr>)}</tbody></table></div>
          ) : <div className="card mut">目前沒有禁言的帳號</div>}
        </section>
      </div>
    </main>
  );
}
