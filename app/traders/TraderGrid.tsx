"use client";
import { useEffect, useState, useTransition } from "react";
import { toggleLike } from "./actions";
import Icon from "@/components/Icon";
import Portal from "@/components/Portal";
import ContactLinks from "@/components/ContactLinks";

export type TItem = {
  id: number; name: string; avatar: string | null; title: string; body: string;
  markets: string[]; firms: string[]; contact: string | null;
  total: number; count: number; comments: number;
};
const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");

// 出金高手：點頭像不換頁，直接打開小視窗看自我介紹
export default function TraderGrid({ items }: { items: TItem[] }) {
  const [open, setOpen] = useState<TItem | null>(null);
  const [showC, setShowC] = useState(false);
  const [lk, setLk] = useState<{ liked: boolean; n: number; me: boolean } | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => {
    setShowC(false); setLk(null);
    if (!open) return;
    fetch(`/api/forum/post?id=${open.id}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (d) setLk({ liked: !!d.liked, n: d.post?.forum_likes?.[0]?.count ?? 0, me: !!d.me });
    }).catch(() => {});
  }, [open]);
  const like = () => open && start(async () => {
    const r = await toggleLike(open.id);
    if ("count" in r) setLk((o) => ({ liked: !!r.liked, n: r.count ?? 0, me: o?.me ?? true }));
  });
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);
  const Avatar = ({ t, big = false }: { t: TItem; big?: boolean }) => (
    <span className={"trader-ring" + (big ? " big" : "")}>
      {t.avatar ? <img src={t.avatar} alt="" referrerPolicy="no-referrer" /> : <span className="trader-initial">{t.name.slice(0, 1)}</span>}
      <span className="trader-check" aria-label="TA 已認證">✔</span>
    </span>
  );
  return (
    <>
      <div className="trader-grid">
        {items.map((t) => (
          <button key={t.id} type="button" className="trader-item" onClick={() => setOpen(t)} aria-haspopup="dialog">
            <Avatar t={t} />
            <b className="trader-name">{t.name}</b>
            {t.count ? <span className="num pos" style={{ fontSize: 13, fontWeight: 700 }}>出金 {usd(t.total)} · {t.count} 次</span> : null}
            <span className="trader-title">{t.title}</span>
            {t.markets.length ? <span className="trader-tags">{t.markets.slice(0, 3).join(" · ")}</span> : null}
          </button>
        ))}
      </div>
      {open ? (
        <Portal><div className="lm-back" onClick={() => setOpen(null)}>
          <div className="tp" role="dialog" aria-modal="true" aria-labelledby="tp-name" onClick={(e) => e.stopPropagation()}>
            <button className="lm-x" aria-label="關閉" onClick={() => setOpen(null)}>×</button>
            <div className="tp-head">
              <Avatar t={open} big />
              <div>
                <div className="tp-kicker">TA 認證交易員</div>
                <h2 id="tp-name">{open.name}</h2>
                {open.count ? <div className="num pos tp-sum">累積出金 {usd(open.total)} USD · {open.count} 次</div> : null}
              </div>
            </div>
            <p className="tp-quote">{open.title}</p>
            <dl className="tp-meta">
              {open.markets.length ? <><dt>主要交易</dt><dd>{open.markets.map((m) => <span key={m} className="chip on">{m}</span>)}</dd></> : null}
              {open.firms.length ? <><dt>考試資助</dt><dd>{open.firms.map((m) => <span key={m} className="chip">{m}</span>)}</dd></> : null}

            </dl>
            {open.body.trim() && !open.body.startsWith("（這位交易員還沒有寫介紹內文）") ? <div className="tp-body">{open.body.trim()}</div> : null}
            {showC ? <div className="tp-contact"><ContactLinks contact={open.contact} empty="這位交易員還沒有留下聯絡方式" /></div> : null}
            <div className="tp-foot">
              <button type="button" className={"like-btn" + (lk?.liked ? " on" : "")} disabled={pending || !lk?.me} onClick={like} aria-pressed={!!lk?.liked} title={lk?.me ? "" : "登入後可以按愛心"}>
                <span aria-hidden="true">{lk?.liked ? "♥" : "♡"}</span> {lk?.n ?? 0}
              </button>
              <button type="button" className="btn pri sm" onClick={() => setShowC((v) => !v)} aria-expanded={showC}>{showC ? "收起社群媒體" : "查看社群媒體"}</button>
            </div>
          </div>
        </div></Portal>
      ) : null}
    </>
  );
}
