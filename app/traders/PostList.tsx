"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import Icon from "@/components/Icon";
import Portal from "@/components/Portal";
import { addComment, toggleLike } from "./actions";

export type Row = { id: number; title: string; summary: string | null; excerpt: string; name: string; when: string; comments: number; likes: number; payout: { usd: string; firm: string } | null };
type Detail = {
  post: { id: number; user_id: string; title: string; summary?: string | null; body: string; created_at: string; media?: { url: string; type: "image" | "video" }[]; verified_traders: { display_name: string; avatar_url: string | null } | null; payout_feed?: { amount_usd: number; firm: string } | null; forum_likes?: { count: number }[] };
  comments: { id: number; user_id: string; author_name: string; body: string; hidden: boolean; created_at: string }[];
  liked: boolean; me: { id: string; name: string } | null;
};
const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const when = (iso: string) => new Date(iso).toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric" });

// 論壇區：點文章不換頁，跳出框框看完整內容、按愛心、留言
export default function PostList({ rows }: { rows: Row[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const [d, setD] = useState<Detail | null>(null);
  const [err, setErr] = useState("");
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const [likes, setLikes] = useState<Record<number, number>>({});
  const load = useCallback(async (id: number) => {
    setErr("");
    const r = await fetch(`/api/forum/post?id=${id}`, { cache: "no-store" });
    if (!r.ok) { setErr("讀取失敗，請稍後再試"); return; }
    setD(await r.json());
  }, []);
  useEffect(() => {
    if (open == null) return;
    setD(null); load(open);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open, load]);
  const likeCount = (id: number, base: number) => likes[id] ?? base;
  const like = () => d && start(async () => {
    const r = await toggleLike(d.post.id);
    if ("error" in r && r.error) return setErr(r.error);
    if ("count" in r) { setLikes((o) => ({ ...o, [d.post.id]: r.count! })); setD({ ...d, liked: !!r.liked }); }
  });
  const send = () => d && start(async () => {
    const r = await addComment(d.post.id, text);
    if ("error" in r && r.error) return setErr(r.error);
    setText(""); load(d.post.id);
  });
  const mineCommented = d?.me && d.comments.some((c) => c.user_id === d.me!.id);
  return (
    <>
      <div className="post-list">
        {rows.map((p) => (
          <button key={p.id} type="button" className="card post-row" onClick={() => setOpen(p.id)} aria-haspopup="dialog">
            <span className="avatar">{p.name.slice(0, 1)}</span>
            <div style={{ minWidth: 0, textAlign: "left" }}>
              <h3>{p.title}</h3>
              {p.payout ? <span className="payout-badge sm"><Icon name="cash" size={13} /> {p.payout.usd} · {p.payout.firm}</span> : null}
              <p>{p.summary || p.excerpt}</p>
              <div className="meta"><b>{p.name}</b> <span className="ok-pill">✔</span> · {p.when} · <span className="pl-like">♥ {likeCount(p.id, p.likes)}</span> · <Icon name="chat" size={13} className="ic-in" />{p.comments}</div>
            </div>
          </button>
        ))}
      </div>
      {open != null ? (
        <Portal>
          <div className="lm-back" onClick={() => setOpen(null)}>
            <div className="tp post-modal" role="dialog" aria-modal="true" aria-labelledby="pm-title" onClick={(e) => e.stopPropagation()}>
              <button className="lm-x" aria-label="關閉" onClick={() => setOpen(null)}>×</button>
              {!d ? <p className="mut">{err || "讀取中…"}</p> : (
                <>
                  <div className="pm-head">
                    <span className="avatar">{(d.post.verified_traders?.display_name ?? "?").slice(0, 1)}</span>
                    <div><b>{d.post.verified_traders?.display_name}</b> <span className="ok-pill">✔ TA 認證</span><div className="mut" style={{ fontSize: 12 }}>{when(d.post.created_at)}</div></div>
                  </div>
                  <h2 id="pm-title" className="pm-title">{d.post.title}</h2>
                  {d.post.payout_feed ? <span className="payout-badge sm"><Icon name="cash" size={13} /> {usd(Number(d.post.payout_feed.amount_usd))} · {d.post.payout_feed.firm}</span> : null}
                  {d.post.summary ? <p className="pm-summary">{d.post.summary}</p> : null}
                  <div className="pm-body">{d.post.body}</div>
                  {d.post.media?.length ? <div className="post-media">{d.post.media.map((m) => m.type === "video" ? <video key={m.url} src={m.url} controls playsInline preload="metadata" /> : <a key={m.url} href={m.url} target="_blank" rel="noopener noreferrer"><img src={m.url} alt="" loading="lazy" /></a>)}</div> : null}
                  <div className="pm-actions">
                    <button type="button" className={"like-btn" + (d.liked ? " on" : "")} disabled={pending || !d.me} onClick={like} aria-pressed={d.liked} title={d.me ? "" : "登入後可以按愛心"}>
                      <span aria-hidden="true">{d.liked ? "♥" : "♡"}</span> {likeCount(d.post.id, d.post.forum_likes?.[0]?.count ?? 0)}
                    </button>
                    <span className="mut"><Icon name="chat" size={14} className="ic-in" />{d.comments.filter((c) => !c.hidden).length} 則留言</span>
                    <Link className="btn sm light" href={`/traders/post/${d.post.id}`} style={{ marginLeft: "auto" }}>開新頁／檢舉</Link>
                  </div>
                  <div className="pm-comments">
                    {d.comments.filter((c) => !c.hidden).map((c) => (
                      <div key={c.id} className="comment">
                        <span className="avatar sm">{c.author_name.slice(0, 1)}</span>
                        <div style={{ minWidth: 0 }}><div className="meta"><b>{c.author_name}</b>{c.user_id === d.post.user_id ? <span className="ok-pill">作者</span> : null} · {when(c.created_at)}</div><div style={{ whiteSpace: "pre-wrap" }}>{c.body}</div></div>
                      </div>
                    ))}
                    {!d.comments.length ? <p className="mut" style={{ margin: 0 }}>還沒有留言，來當第一個吧</p> : null}
                  </div>
                  {!d.me ? <Link className="btn pri sm" href="/login">登入後留言、按愛心</Link>
                    : mineCommented && d.me.id !== d.post.user_id ? <p className="mut" style={{ fontSize: 13 }}>每篇文章每人限留言一則，可以到文章頁修改</p>
                    : (
                      <div className="pm-reply">
                        <textarea rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={`以 ${d.me.name} 留言：友善交流，問問題或給作者鼓勵`} />
                        <button type="button" className="btn pri sm" disabled={pending || !text.trim()} onClick={send}>{pending ? "送出中…" : "送出"}</button>
                      </div>
                    )}
                  {err ? <p role="alert" style={{ color: "var(--neg)", margin: "8px 0 0" }}>{err}</p> : null}
                </>
              )}
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}
