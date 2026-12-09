"use client";
// 收件夾：出金通知、網站更新、活動抽獎都在這裡。紅點＝上次打開之後的新訊息。
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Announcement, Payout } from "@/lib/payouts";

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const KEY = "ta-inbox-seen";
type Item = { key: string; type: "payout" | "update" | "event"; at: string; p?: Payout; a?: Announcement };
const TABS = [["all", "全部"], ["payout", "出金"], ["update", "網站更新"], ["event", "活動抽獎"]] as const;
const ICON = { payout: "🎉", update: "🆕", event: "🎁" };
const mmdd = (s: string) => { const d = new Date(s); return `${d.getMonth() + 1}/${d.getDate()}`; };

export default function Inbox({ payouts, news }: { payouts: Payout[]; news: Announcement[] }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("all");
  const [seen, setSeen] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { try { setSeen(localStorage.getItem(KEY) ?? ""); } catch { setSeen(""); } }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("click", close); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", esc); };
  }, []);
  const items: Item[] = [
    ...payouts.map((p) => ({ key: "p" + p.id, type: "payout" as const, at: p.created_at, p })),
    ...news.map((a) => ({ key: "a" + a.id, type: a.kind, at: a.created_at, a })),
  ].sort((x, y) => y.at.localeCompare(x.at));
  const unread = seen === null ? 0 : items.filter((i) => i.at > seen).length;
  const shown = tab === "all" ? items : items.filter((i) => i.type === tab);
  const toggle = () => {
    setOpen((o) => !o);
    const latest = items[0]?.at;
    if (latest) { try { localStorage.setItem(KEY, latest); } catch {} }
  };
  return (
    <div ref={box} style={{ position: "relative" }}>
      <button type="button" className="btn sm" aria-expanded={open} aria-label={`收件夾${unread ? `，${unread} 則新訊息` : ""}`} onClick={toggle} style={{ position: "relative", gap: 6 }}>
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></svg>
        收件夾
        {unread ? <span style={{ position: "absolute", top: -6, right: -6, minWidth: 18, height: 18, borderRadius: 9, background: "var(--neg)", color: "#fff", fontSize: 11, display: "grid", placeItems: "center", padding: "0 4px" }}>{unread}</span> : null}
      </button>
      {open ? (
        <div role="dialog" aria-label="收件夾" className="card" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: "min(360px, 90vw)", padding: 14, zIndex: 30 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <b style={{ fontSize: 16 }}>📥 收件夾</b>
            <span className="mut" style={{ fontSize: 12 }}>出金只顯示 TA 認證過的</span>
          </div>
          <div role="tablist" style={{ display: "flex", gap: 4, background: "var(--soft)", padding: 3, borderRadius: 10, marginBottom: 10 }}>
            {TABS.map(([k, l]) => (
              <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}
                style={{ flex: 1, border: 0, borderRadius: 8, minHeight: 30, fontSize: 13, cursor: "pointer", background: tab === k ? "#fff" : "transparent", color: tab === k ? "var(--ink)" : "var(--mut)", boxShadow: tab === k ? "0 1px 2px #1f27331a" : "none" }}>{l}</button>
            ))}
          </div>
          {shown.length ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8, maxHeight: 380, overflowY: "auto" }}>
              {shown.map((i) => {
                const fresh = seen !== null && i.at > seen;
                const inner = i.p ? (
                  <>
                    <div style={{ fontSize: 14 }}><b>{i.p.trader}</b> 在 <b>{i.p.firm}</b> 出金</div>
                    <div className="num" style={{ marginTop: 2 }}><span className="pos" style={{ fontWeight: 600 }}>{usd(i.p.amount_usd)} USD</span> <span className="mut" style={{ fontSize: 13 }}>NT${Math.round(i.p.amount_usd * 32).toLocaleString("en-US")}</span></div>
                    <div className="mut" style={{ fontSize: 12, marginTop: 2 }}>✔ TA 已認證 · {i.p.payout_date.slice(5).replace("-", "/")}</div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{i.a!.title}</div>
                    {i.a!.body ? <div className="mut" style={{ fontSize: 13, marginTop: 2 }}>{i.a!.body}</div> : null}
                    <div className="mut" style={{ fontSize: 12, marginTop: 2 }}>{i.type === "event" ? "活動抽獎" : "網站更新"} · {mmdd(i.at)}{i.a!.link ? " · 點我查看 →" : ""}</div>
                  </>
                );
                const style = { display: "flex", gap: 10, background: fresh ? "#eaf1fc" : "var(--soft)", borderRadius: 10, padding: "9px 11px", color: "var(--ink)", textDecoration: "none" } as const;
                const body = <><span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1.4 }}>{ICON[i.type]}</span><div style={{ minWidth: 0 }}>{inner}</div></>;
                return <li key={i.key}>{i.a?.link ? <Link href={i.a.link} style={style} onClick={() => setOpen(false)}>{body}</Link> : <div style={style}>{body}</div>}</li>;
              })}
            </ul>
          ) : <p className="mut" style={{ margin: "6px 0", fontSize: 14 }}>這裡還沒有訊息。</p>}
        </div>
      ) : null}
    </div>
  );
}
