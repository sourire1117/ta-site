"use client";
import { useCallback, useState, useTransition } from "react";
import Icon from "@/components/Icon";
import ReportMenu from "@/components/ReportMenu";
import { addComment, toggleLike } from "./actions";

export type Row = { id: number; avatar: string | null; title: string; summary: string | null; excerpt: string; name: string; when: string; comments: number; likes: number; payout: { usd: string; firm: string } | null };
type Detail = {
  post: { id: number; user_id: string; body: string; media?: { url: string; type: "image" | "video" }[]; forum_likes?: { count: number }[] };
  comments: { id: number; user_id: string; author_name: string; body: string; hidden: boolean; created_at: string }[];
  liked: boolean; me: { id: string; name: string; avatar: string | null } | null; avatars?: Record<string, string | null>;
};
const Av = ({ src, name, sm = false }: { src?: string | null; name: string; sm?: boolean }) => (
  <span className={"avatar" + (sm ? " sm" : "")}>{src ? <img src={src} alt="" referrerPolicy="no-referrer" /> : name.slice(0, 1)}</span>
);
const when = (iso: string) => new Date(iso).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric" });

// 論壇區：點文章就在原地往下展開完整內容、留言、愛心、檢舉，不換頁
export default function PostList({ rows }: { rows: Row[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<number, Detail>>({});
  const [likes, setLikes] = useState<Record<number, number>>({});
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const load = useCallback(async (id: number) => {
    const r = await fetch(`/api/forum/post?id=${id}`, { cache: "no-store" });
    if (!r.ok) { setErr("讀取失敗，請稍後再試"); return; }
    const d = (await r.json()) as Detail;
    setCache((c) => ({ ...c, [id]: d }));
  }, []);
  const toggle = (id: number) => { setErr(""); setText(""); if (open === id) return setOpen(null); setOpen(id); if (!cache[id]) load(id); };
  return (
    <div className="post-list">
      {rows.map((p) => {
        const d = cache[p.id], isOpen = open === p.id;
        const likeN = likes[p.id] ?? d?.post.forum_likes?.[0]?.count ?? p.likes;
        const like = () => d && start(async () => {
          const r = await toggleLike(p.id);
          if ("error" in r && r.error) return setErr(r.error);
          if ("count" in r) { setLikes((o) => ({ ...o, [p.id]: r.count! })); setCache((c) => ({ ...c, [p.id]: { ...d, liked: !!r.liked } })); }
        });
        const send = () => start(async () => {
          const r = await addComment(p.id, text);
          if ("error" in r && r.error) return setErr(r.error);
          setText(""); load(p.id);
        });
        const mineCommented = d?.me && d.comments.some((c) => c.user_id === d.me!.id) && d.me.id !== d.post.user_id;
        return (
          <article key={p.id} className={"card post-row" + (isOpen ? " open" : "")}>
            <button type="button" className="pr-head" onClick={() => toggle(p.id)} aria-expanded={isOpen}>
              <Av src={p.avatar} name={p.name} />
              <div style={{ minWidth: 0, textAlign: "left", flex: 1 }}>
                <h3>{p.title}</h3>
                {p.payout ? <span className="payout-badge sm"><Icon name="cash" size={13} /> {p.payout.usd} · {p.payout.firm}</span> : null}
                {p.summary || !isOpen ? <p className="pr-preview">{p.summary || p.excerpt}</p> : null}
                {!isOpen ? <span className="pr-more">觀看更多</span> : null}
                <div className="meta"><b>{p.name}</b> <span className="ok-pill">✔</span> · {p.when} · <span className="pl-like">♥ {likeN}</span> · <Icon name="chat" size={13} className="ic-in" />{d ? d.comments.filter((c) => !c.hidden).length : p.comments}</div>
              </div>
              <svg className="pr-chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
            {isOpen ? (
              <div className="pr-body">
                {!d ? <p className="mut">{err || "讀取中…"}</p> : (
                  <>
                    <div className="pm-body">{d.post.body}</div>
                    {d.post.media?.length ? <div className="post-media">{d.post.media.map((m) => m.type === "video" ? <video key={m.url} src={m.url} controls playsInline preload="metadata" /> : <a key={m.url} href={m.url} target="_blank" rel="noopener noreferrer"><img src={m.url} alt="" loading="lazy" /></a>)}</div> : null}
                    <div className="pm-actions">
                      <button type="button" className={"like-btn" + (d.liked ? " on" : "")} disabled={pending || !d.me} onClick={like} aria-pressed={d.liked} title={d.me ? "" : "登入後可以按愛心"}>
                        <span aria-hidden="true">{d.liked ? "♥" : "♡"}</span> {likeN}
                      </button>
                      <span className="mut"><Icon name="chat" size={14} className="ic-in" />{d.comments.filter((c) => !c.hidden).length} 則留言</span>
                      <span style={{ marginLeft: "auto" }}><ReportMenu postId={p.id} loggedIn={!!d.me} /></span>
                    </div>
                    <div className="pm-comments">
                      {d.comments.filter((c) => !c.hidden).map((c) => (
                        <div key={c.id} className="comment">
                          <Av src={d.avatars?.[c.user_id]} name={c.author_name} sm />
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="meta"><b>{c.author_name}</b>{c.user_id === d.post.user_id ? <span className="ok-pill">作者</span> : null} · {when(c.created_at)}<span style={{ marginLeft: "auto" }}>{d.me?.id !== c.user_id ? <ReportMenu commentId={c.id} loggedIn={!!d.me} onDone={() => load(p.id)} /> : null}</span></div>
                            <div style={{ whiteSpace: "pre-wrap" }}>{c.body}</div>
                          </div>
                        </div>
                      ))}
                      {!d.comments.length ? <p className="mut" style={{ margin: 0 }}>還沒有留言，來當第一個吧</p> : null}
                    </div>
                    {!d.me ? <a className="btn pri sm" href="/login">登入後留言、按愛心</a>
                      : mineCommented ? <p className="mut" style={{ fontSize: 13 }}>每篇文章每人限留言一則</p>
                      : (
                        <div className="pm-reply">
                          <Av src={d.me.avatar} name={d.me.name} sm />
                          <textarea rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={`以 ${d.me.name} 留言：友善交流，問問題或給作者鼓勵`} />
                          <button type="button" className="btn pri sm" disabled={pending || !text.trim()} onClick={send}>{pending ? "送出中…" : "送出"}</button>
                        </div>
                      )}
                    {err ? <p role="alert" style={{ color: "var(--neg)", margin: "8px 0 0" }}>{err}</p> : null}
                  </>
                )}
              </div>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
