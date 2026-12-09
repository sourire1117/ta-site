"use client";
import { useState, useTransition } from "react";
import { updateDisplayName } from "./actions";

export default function NameForm({ current, google }: { current: string; google: string }) {
  const [v, setV] = useState(current);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 style={{ fontSize: 18 }}>顯示名稱</h3>
      <p className="mut" style={{ fontSize: 14, margin: "4px 0 0" }}>會出現在帳本標題（例如「{v || google || "你的名字"}，這段期間…」）和頁首。留空就用 Google 名字「{google}」。</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
        <input value={v} onChange={(e) => setV(e.target.value)} maxLength={30} placeholder={google} aria-label="顯示名稱" style={{ maxWidth: 280 }} />
        <button className="btn pri" disabled={pending} onClick={() => start(async () => { const r = await updateDisplayName(v); setMsg(r.error ?? "已儲存 ✓"); })}>{pending ? "儲存中…" : "儲存"}</button>
      </div>
      {msg ? <p role="status" style={{ fontSize: 14, margin: "8px 0 0" }}>{msg}</p> : null}
    </div>
  );
}
