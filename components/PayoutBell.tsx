"use client";
// 出金通知鈴鐺：紅點顯示還沒看過的認證出金，點開看最近 10 筆
import { useEffect, useRef, useState } from "react";
import type { Payout } from "@/lib/payouts";

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const KEY = "ta-payout-seen";

export default function PayoutBell({ items }: { items: Payout[] }) {
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { try { setSeen(Number(localStorage.getItem(KEY) || 0)); } catch { setSeen(0); } }, []);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);
  const maxId = items.reduce((m, p) => Math.max(m, p.id), 0);
  const unread = seen === null ? 0 : items.filter((p) => p.id > seen).length;
  return (
    <div ref={box} style={{ position: "relative" }}>
      <button type="button" className="btn sm" aria-label={`出金通知${unread ? `，${unread} 則未讀` : ""}`} aria-expanded={open}
        onClick={() => { setOpen((o) => !o); if (maxId) { try { localStorage.setItem(KEY, String(maxId)); } catch {} setSeen(maxId); } }}
        style={{ position: "relative", minWidth: 40, padding: "0 10px" }}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>
        {unread ? <span style={{ position: "absolute", top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 9, background: "var(--neg)", color: "#fff", fontSize: 11, display: "grid", placeItems: "center", padding: "0 4px" }}>{unread}</span> : null}
      </button>
      {open ? (
        <div role="dialog" aria-label="出金通知" className="card" style={{ position: "absolute", right: 0, top: "calc(100% + 8px)", width: 320, padding: 14, zIndex: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8 }}>
            <b>🎉 出金通知</b><span className="mut" style={{ fontSize: 12 }}>只顯示 TA 認證過的出金</span>
          </div>
          {items.length ? (
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8, maxHeight: 360, overflowY: "auto" }}>
              {items.map((p) => (
                <li key={p.id} style={{ background: "var(--soft)", borderRadius: 10, padding: "8px 10px", fontSize: 14 }}>
                  <div><b>{p.trader}</b> 在 <b>{p.firm}</b> 出金</div>
                  <div style={{ display: "flex", justifyContent: "space-between", marginTop: 2 }}>
                    <span className="num pos" style={{ fontWeight: 600 }}>{usd(p.amount_usd)} USD <span className="mut" style={{ fontWeight: 400 }}>（NT${Math.round(p.amount_usd * 32).toLocaleString("en-US")}）</span></span>
                    <span className="mut" style={{ fontSize: 12 }}>{p.payout_date.slice(5).replace("-", "/")} · ✔ 已認證</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="mut" style={{ margin: 0, fontSize: 14 }}>目前還沒有認證出金。</p>}
        </div>
      ) : null}
    </div>
  );
}
