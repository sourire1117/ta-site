"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { report } from "@/app/traders/actions";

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
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  const send = () => start(async () => {
    const reason = why === "其他" ? `其他：${other.trim()}` : why;
    const r = await report({ postId, commentId }, reason);
    if ("error" in r && r.error) { setMsg(r.error); return; }
    setDone(true); setMsg("已送出檢舉，內容會先隱藏，等站長確認"); onDone?.();
  });
  return (
    <div className="rep" ref={ref}>
      <button type="button" className="rep-btn" disabled={done} onClick={() => (loggedIn ? setOpen((o) => !o) : setMsg("登入後才能檢舉"))} aria-expanded={open}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>
        {done ? "已檢舉" : "檢舉"}
      </button>
      {open && !done ? (
        <div className="rep-menu" role="dialog" aria-label="檢舉原因">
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
        </div>
      ) : null}
      {msg ? <span className="rep-msg" role="status">{msg}</span> : null}
    </div>
  );
}
