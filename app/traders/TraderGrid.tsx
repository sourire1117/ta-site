"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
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
              {open.contact ? <><dt>聯絡方式</dt><dd><ContactLinks contact={open.contact} /></dd></> : null}
            </dl>
            {open.body.trim() && !open.body.startsWith("（這位交易員還沒有寫介紹內文）") ? <div className="tp-body">{open.body.trim()}</div> : null}
            <div className="tp-foot">
              <span className="mut"><Icon name="chat" size={14} className="ic-in" />{open.comments} 則留言</span>
              <Link className="btn pri sm" href={`/traders/post/${open.id}`}>看完整介紹與留言</Link>
            </div>
          </div>
        </div></Portal>
      ) : null}
    </>
  );
}
