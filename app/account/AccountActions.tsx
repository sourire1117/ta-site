"use client";
import { useState, useTransition } from "react";
import { deleteAllRecords, requestAccountDeletion } from "./actions";

export default function AccountActions({ count }: { count: number }) {
  const [txt, setTxt] = useState("");
  const [msg, setMsg] = useState<{ a?: string; b?: string }>({});
  const [pending, start] = useTransition();
  return (
    <>
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: 18 }}>刪除全部帳本紀錄</h3>
        <p className="mut" style={{ fontSize: 14 }}>會刪除你目前的 {count} 筆資金紀錄，帳號保留，刪除後無法復原。請輸入「刪除」兩個字確認。</p>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="刪除" aria-label="輸入刪除確認" style={{ maxWidth: 200 }} />
          <button className="btn" disabled={pending || txt.trim() !== "刪除" || !count} style={{ color: "var(--neg)", borderColor: "#f0c9ce" }}
            onClick={() => start(async () => { const r = await deleteAllRecords(txt); setMsg({ a: r.error ?? "已刪除全部紀錄。" }); setTxt(""); })}>刪除全部紀錄</button>
        </div>
        {msg.a ? <p role="status" style={{ fontSize: 14 }}>{msg.a}</p> : null}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3 style={{ fontSize: 18 }}>申請刪除帳戶</h3>
        <p className="mut" style={{ fontSize: 14 }}>帳戶、帳本與所有相關資料會在 30 天內完全刪除，無法復原。之後用同一個 Google 帳號登入，會變成一個全新的空帳號。</p>
        <button className="btn" disabled={pending || !!msg.b} style={{ color: "var(--neg)", borderColor: "#f0c9ce" }}
          onClick={() => { if (confirm("確定要申請刪除整個帳戶與全部資料嗎？")) start(async () => { const r = await requestAccountDeletion(); setMsg((m) => ({ ...m, b: r.error ?? "已收到申請，會在 30 天內完成刪除。" })); }); }}>申請刪除帳戶</button>
        {msg.b ? <p role="status" style={{ fontSize: 14 }}>{msg.b}</p> : null}
      </div>
    </>
  );
}
