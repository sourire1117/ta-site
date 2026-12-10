import Link from "next/link";
import { notFound } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { ReportActions, BanButton, TicketReply, PostEditor, CommentEditor, TraderEditor } from "./AdminActions";

export const metadata = { title: "管理員 · TA PropFirm 交易助教", robots: { index: false } };
export const dynamic = "force-dynamic";

type Ticket = { id: number; created_at: string; kind: string; email: string; body: string; status: string; attachments: string[]; user_name: string; replies: { body: string; at: string }[] };
type Post = { id: number; created_at: string; updated_at: string; kind: string; title: string; summary: string | null; body: string; hidden: boolean; user_id: string; author: string | null; media: { url: string; type: string }[]; likes: number; comments: number };
type Cmt = { id: number; created_at: string; post_id: number; post_title: string | null; post_kind: string | null; post_author: string | null; user_id: string; author_name: string; email: string | null; body: string; hidden: boolean; banned: boolean };
type Trader = { user_id: string; display_name: string; contact: string | null; avatar_url: string | null; markets: string[]; firms: string[]; is_test: boolean; verified_at: string; email: string | null; banned: boolean; posts: number };
type Rep = { id: number; created_at: string; reason: string | null; status: string; post_id: number | null; comment_id: number | null; title: string | null; body: string | null; author_id: string | null; author_name: string | null; reporter_email: string | null; banned: boolean };
type Ban = { user_id: string; name: string; email: string; reason: string | null; created_at: string };

const KIND: Record<string, string> = { member: "一般會員", kol: "KOL 合作", trader: "出金證明／認證", firm: "PropFirm／券商", bug: "網站錯誤" };
const REP: Record<string, string> = { open: "待處理", deleted: "已刪除", kept: "已保留" };
// 這則內容在網站上的位置：出金論壇 › 論壇區／交易員介紹 › 誰的哪一篇
function Where({ kind, author, title, id, comment }: { kind: string | null; author: string | null; title: string | null; id: number | null; comment?: boolean }) {
  if (!id || !kind) return <div className="adm-where gone">📍 原文章已刪除</div>;
  const intro = kind === "intro";
  const href = intro ? "/traders" : `/traders/post/${id}`;
  return (
    <div className="adm-where">
      <span className="aw-ic" aria-hidden="true">📍</span>
      <span className="aw-path">出金論壇<i>›</i>{intro ? "交易員介紹" : "論壇區"}<i>›</i><b>{author ?? "（未知交易員）"}</b> 的{intro ? "自我介紹" : <>文章「<b>{title}</b>」</>}{comment ? <em>底下的留言</em> : null}</span>
      <a href={href} target="_blank" rel="noopener noreferrer">開啟原文 ↗</a>
    </div>
  );
}
const t = (iso: string) => new Date(iso).toLocaleString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
const TABS = [["inbox", "客服收件匣"], ["posts", "論壇文章"], ["comments", "留言"], ["traders", "交易員資料"], ["reports", "檢舉"], ["bans", "禁言名單"]] as const;
type Tab = (typeof TABS)[number][0];

// 管理員分頁：只有 site_admins 名單裡的信箱登入才看得到（其他人顯示找不到頁面）
export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string; s?: string; q?: string }> }) {
  const sp = await searchParams;
  const tab: Tab = (TABS.find(([k]) => k === sp.tab)?.[0] ?? "inbox") as Tab;
  const q = (sp.q ?? "").trim().toLowerCase();
  const supabase = await supabaseServer();
  const { data: isAdmin } = await supabase.rpc("is_site_admin");
  if (!isAdmin) notFound();
  await supabase.rpc("close_stale_tickets");

  const match = (...xs: (string | null | undefined)[]) => !q || xs.some((x) => (x ?? "").toLowerCase().includes(q));
  let body: React.ReactNode = null;

  if (tab === "inbox") {
    const st = sp.s === "resolved" || sp.s === "all" ? sp.s : "open";
    const { data } = await supabase.rpc("admin_tickets", { p_status: st });
    const list = ((data ?? []) as Ticket[]).filter((x) => match(x.email, x.body, x.user_name));
    // 附件：產生 1 小時有效的下載連結
    const links = new Map<string, string>();
    const paths = list.flatMap((x) => x.attachments ?? []);
    if (paths.length) {
      const { data: signed } = await supabase.storage.from("reports").createSignedUrls(paths, 3600);
      for (const s of signed ?? []) if (s.signedUrl && s.path) links.set(s.path, s.signedUrl);
    }
    body = (
      <>
        <div className="adm-filter">
          {[["open", "處理中"], ["resolved", "已結案"], ["all", "全部"]].map(([k, l]) => <Link key={k} href={`/admin?tab=inbox&s=${k}`} className={"chip" + (st === k ? " on" : "")}>{l}</Link>)}
        </div>
        {list.length ? list.map((x) => (
          <article key={x.id} className={"card adm-card" + (x.status === "open" ? " is-open" : "")}>
            <div className="adm-top">
              <span className={"pill adm-st st-" + x.status}>{x.status === "open" ? "處理中" : "已結案"}</span>
              <b>{x.user_name}</b><span className="mut">{x.email}</span>
              <span className="pill">{KIND[x.kind] ?? x.kind}</span>
              <span className="mut adm-time">{t(x.created_at)}</span>
            </div>
            <p className="adm-body">{x.body}</p>
            {x.attachments?.length ? (
              <div className="adm-files">
                {x.attachments.map((p, i) => {
                  const u = links.get(p);
                  const img = /\.(png|jpe?g|webp|gif)$/i.test(p);
                  return u ? <a key={p} href={u} target="_blank" rel="noopener noreferrer" className="adm-file">{img ? <img src={u} alt={`附件 ${i + 1}`} /> : <span>附件 {i + 1}<small>{p.split(".").pop()}</small></span>}</a> : <span key={p} className="adm-file mut">附件 {i + 1}</span>;
                })}
              </div>
            ) : null}
            {x.replies.length ? (
              <div className="adm-replies">
                {x.replies.map((r, i) => <div key={i} className="adm-rep-item"><small>你的回覆 · {t(r.at)}</small><p>{r.body}</p></div>)}
              </div>
            ) : null}
            <TicketReply id={x.id} open={x.status === "open"} />
          </article>
        )) : <div className="card mut">{st === "open" ? "目前沒有處理中的信 🎉" : "沒有符合的信"}</div>}
      </>
    );
  } else if (tab === "posts") {
    const { data } = await supabase.rpc("admin_posts");
    const list = ((data ?? []) as Post[]).filter((x) => match(x.title, x.body, x.author, x.summary));
    body = list.length ? list.map((x) => (
      <article key={x.id} className={"card adm-card" + (x.hidden ? " is-hidden" : "")}>
        <Where kind={x.kind} author={x.author} title={x.title} id={x.id} />
        <div className="adm-top">
          <span className={"pill adm-kind k-" + x.kind}>{x.kind === "intro" ? "自我介紹" : "論壇文章"}</span>
          {x.hidden ? <span className="pill adm-st st-deleted">已隱藏</span> : null}
          <b className="adm-title">{x.title}</b>
          <span className="mut adm-time">發布 {t(x.created_at)} · ♥ {x.likes} · 💬 {x.comments} 則留言</span>
        </div>
        <div className="adm-sub">作者：<b>{x.author ?? "—"}</b></div>
        {x.summary ? <p className="adm-sum">{x.summary}</p> : null}
        <details className="adm-more"><summary>看內文{x.media?.length ? `（${x.media.length} 個圖片／影片）` : ""}</summary><p className="adm-body">{x.body}</p></details>
        <div className="adm-row">
          <PostEditor p={x} />
        </div>
      </article>
    )) : <div className="card mut">沒有文章</div>;
  } else if (tab === "comments") {
    const { data } = await supabase.rpc("admin_comments");
    const list = ((data ?? []) as Cmt[]).filter((x) => match(x.body, x.author_name, x.email, x.post_title));
    body = list.length ? list.map((x) => (
      <article key={x.id} className={"card adm-card" + (x.hidden ? " is-hidden" : "")}>
        <Where kind={x.post_kind} author={x.post_author} title={x.post_title} id={x.post_id} comment />
        <div className="adm-top">
          <span className="pill adm-kind k-comment">留言</span>
          {x.hidden ? <span className="pill adm-st st-deleted">已隱藏</span> : null}
          <span>留言者：<b>{x.author_name}</b></span><span className="mut">{x.email}</span>
          {x.banned ? <span className="adm-banned">已禁言</span> : null}
          <span className="mut adm-time">{t(x.created_at)}</span>
        </div>
        <p className="adm-body">{x.body}</p>
        <div className="adm-row">
          <CommentEditor c={x} />
          <BanButton userId={x.user_id} banned={x.banned} />
        </div>
      </article>
    )) : <div className="card mut">沒有留言</div>;
  } else if (tab === "traders") {
    const { data } = await supabase.rpc("admin_traders");
    const list = ((data ?? []) as Trader[]).filter((x) => match(x.display_name, x.email, x.contact));
    body = list.length ? list.map((x) => (
      <article key={x.user_id} className="card adm-card">
        <div className="adm-top">
          {x.avatar_url ? <img src={x.avatar_url} alt="" className="adm-av" /> : <span className="adm-av ph">{x.display_name.slice(0, 1)}</span>}
          <b>{x.display_name}</b><span className="mut">{x.email}</span>
          {x.is_test ? <span className="pill">測試</span> : null}
          {x.banned ? <span className="adm-banned">已禁言</span> : null}
          <span className="mut adm-time">認證 {t(x.verified_at)} · {x.posts} 篇</span>
        </div>
        <div className="adm-sub mut">聯絡方式：{x.contact || "—"}{x.markets?.length ? ` · 市場：${x.markets.join("、")}` : ""}{x.firms?.length ? ` · 公司：${x.firms.join("、")}` : ""}</div>
        <div className="adm-row">
          <TraderEditor t={x} />
          <BanButton userId={x.user_id} banned={x.banned} />
        </div>
      </article>
    )) : <div className="card mut">還沒有認證交易員</div>;
  } else if (tab === "reports") {
    const { data } = await supabase.rpc("admin_reports");
    const list = ((data ?? []) as Rep[]).filter((x) => match(x.body, x.title, x.author_name, x.reason));
    body = list.length ? list.map((r) => (
      <article key={r.id} className={"card adm-card" + (r.status === "open" ? " is-open" : "")}>
        {r.post_id || r.title ? <div className="adm-where"><span className="aw-ic" aria-hidden="true">📍</span><span className="aw-path">出金論壇<i>›</i>{r.comment_id ? <>文章「<b>{r.title ?? "—"}</b>」<em>底下的留言</em></> : <>文章「<b>{r.title ?? "—"}</b>」</>}</span>{r.post_id ? <a href={`/traders/post/${r.post_id}`} target="_blank" rel="noopener noreferrer">開啟原文 ↗</a> : null}</div> : null}
        <div className="adm-top">
          <span className={"pill adm-st st-" + r.status}>{REP[r.status] ?? r.status}</span>
          <b>{r.comment_id ? "留言" : "文章"}</b>
          {r.title ? <span className="mut">「{r.title}」</span> : null}
          <span className="mut adm-time">{t(r.created_at)}</span>
        </div>
        <p className="adm-body">{r.body ?? "（內容已刪除）"}</p>
        <div className="adm-meta">
          <span>作者：<b>{r.author_name ?? "—"}</b>{r.banned ? <span className="adm-banned">已禁言</span> : null}</span>
          <span>原因：<b className="neg">{r.reason ?? "未填"}</b></span>
          <span className="mut">檢舉人：{r.reporter_email ?? "—"}</span>
        </div>
        {r.author_id ? <ReportActions id={r.id} banned={r.banned} open={r.status === "open"} /> : null}
      </article>
    )) : <div className="card mut">目前沒有檢舉</div>;
  } else {
    const { data } = await supabase.rpc("admin_bans");
    const list = ((data ?? []) as Ban[]).filter((x) => match(x.name, x.email, x.reason));
    body = list.length ? (
      <div className="card scroll"><table><thead><tr><th>帳號</th><th>Email</th><th>原因</th><th>時間</th><th></th></tr></thead>
        <tbody>{list.map((b) => <tr key={b.user_id}><td>{b.name}</td><td className="mut">{b.email}</td><td>{b.reason}</td><td className="mut">{t(b.created_at)}</td><td><BanButton userId={b.user_id} banned /></td></tr>)}</tbody></table></div>
    ) : <div className="card mut">目前沒有禁言的帳號</div>;
  }

  return (
    <main>
      <div className="hero adm-hero"><div className="wrap"><div className="eyebrow">ADMIN</div><h1>管理員</h1><p>客服回覆、論壇文章與留言、交易員資料、檢舉與禁言</p></div></div>
      <div className="wrap band" style={{ maxWidth: 1000 }}>
        <nav className="adm-tabs">
          {TABS.map(([k, l]) => <Link key={k} href={`/admin?tab=${k}`} className={tab === k ? "on" : ""}>{l}</Link>)}
        </nav>
        {tab !== "bans" ? (
          <form className="adm-search" action="/admin">
            <input type="hidden" name="tab" value={tab} />
            {tab === "inbox" && sp.s ? <input type="hidden" name="s" value={sp.s} /> : null}
            <input name="q" defaultValue={sp.q ?? ""} placeholder="搜尋名稱、Email 或內容" />
            <button className="btn sm">搜尋</button>
          </form>
        ) : null}
        <div className="adm-list">{body}</div>
      </div>
    </main>
  );
}
