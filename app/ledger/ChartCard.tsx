"use client";
import { useEffect, useState } from "react";

// 帳本的每張圖表：右上角可以收起／展開，收起的狀態會記在這台裝置上
export default function ChartCard({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  const key = "ta-fold:" + title;
  const [open, setOpen] = useState(true);
  useEffect(() => { try { if (localStorage.getItem(key) === "0") setOpen(false); } catch {} }, [key]);
  const toggle = () => { const v = !open; setOpen(v); try { localStorage.setItem(key, v ? "1" : "0"); } catch {} };
  return (
    <div className={"card chart-card" + (open ? "" : " is-folded")} style={{ marginTop: 18 }}>
      <div className="chart-head">
        <div style={{ minWidth: 0 }}>
          <h3 style={{ fontSize: 18 }}>{title}</h3>
          {open ? <p className="mut" style={{ fontSize: 14, margin: "4px 0 0" }}>{sub}</p> : null}
        </div>
        <button type="button" className="fold-btn" aria-expanded={open} aria-label={open ? `收起「${title}」` : `展開「${title}」`} onClick={toggle}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6" /></svg>
          {open ? "收起" : "展開"}
        </button>
      </div>
      <div className="chart-body" hidden={!open}>{children}</div>
    </div>
  );
}
