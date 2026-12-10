"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { report } from "@/app/traders/actions";
import Portal from "./Portal";

const REASONS = ["喊單、帶單或保證獲利", "不實績效或造假出金", "廣告、洗版", "人身攻擊、歧視", "公開別人的個人資料", "其他"];

// 紅色「檢舉」按鈕：在旁邊展開選項（像設定選單），選好原因送出，不換頁
export default function ReportMenu({ postId, commentId, loggedIn, onDone }: { postId?: number; commentId?: number; loggedIn: boolean; onDone?: () => void }) {
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState("");
  const [other, setOther] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top?: number; bottom?: number; right: number } | null>(null);
  // 選單放到最外層、用按鈕的位置定位，不會被下面的卡片擋住；下方空間不夠就往上開
  const place = () => {
    const b = ref.current?.getBoundingClientRect(); if (!b) return;
    const right = Math.max(8, window.innerWidth - b.right);
    setPos(window.innerHeight - b.bottom < 340 ? { bottom: window.innerHeight - b.top + 6, right } : { top: b.bottom + 6, right });
  };
  useEffect(() => {
    if (!open) return;
    place();
    const close = (e: MouseEvent) => { const t = e.target as Node; if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false); };
    const off = () => setOpen(false);
    document.addEventListener("mousedown", close); window.addEventListener("scroll", off, true); window.addEventListener("resize", off);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("scroll", off, true); window.removeEventListener("resize", off); };
  }, [open]);
  const send = () => start(async () => {
    const reason = why === "其他" ? `其他：${other.trim()}` : why;
    const r = await report({ postId, commentId }, reason);
    if ("error" in r && r.error) { setMsg(r.error); return; }
    setDone(true); setMsg("已送出檢舉，站長確認後會處理"); onDone?.();
  });
  return (
    <div className="rep" ref={ref}>
      <button type="button" className="rep-btn" disabled={done} onClick={() => (loggedIn ? setOpen((o) => !o) : setMsg("登入後才能檢舉"))} aria-expanded={open}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
        {done ? "已檢舉" : "檢舉"}
      </button>
      {open && !done && pos ? (
        <Portal><div ref={menuRef} className="rep-menu" role="dialog" aria-label="檢舉原因" style={{ position: "fixed", top: pos.top, bottom: pos.bottom, right: pos.right }}>
          <b>為什麼要檢舉？</b>
          {REASONS.map((r) => (
            <label key={r} className={"rep-opt" + (why === r ? " on" : "")}><input type="radio" name={`rep-${postId ?? "c" + commentId}`} checked={why === r} onChange={() => setWhy(r)} />{r}</label>
          ))}
          {why === "其他" ? <input className="rep-other" value={other} onChange={(e) => setOther(e.target.value)} maxLength={200} placeholder="簡單說明原因" /> : null}
          <p className="mut" style={{ fontSize: 11.5, margin: "4px 0 6px" }}>每個帳號對同一篇只能檢舉一次</p>
          <div style={{ display: "flex", gap: 6 }}>
            <button type="button" className="btn sm rep-send" disabled={pending || !why || (why === "其他" && !other.trim())} onClick={send}>{pending ? "送出中…" : "送出檢舉"}</button>
            <button type="button" className="btn sm" onClick={() => setOpen(false)}>取消</button>
          </div>
        </div></Portal>
      ) : null}
      {msg ? <span className="rep-msg" role="status">{msg}</span> : null}
    </div>
  );
}
