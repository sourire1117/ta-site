"use client";
import { useState, useTransition } from "react";
import { updateDisplayName } from "./actions";

export default function NameForm({ current, google, changedAt }: { current: string; google: string; changedAt?: string }) {
  const next = changedAt ? new Date(new Date(changedAt).getTime() + 7 * 24 * 3600 * 1000) : null;
  const locked = !!next && next.getTime() > Date.now();
  const [v, setV] = useState(current);
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <h3 style={{ fontSize: 18 }}>更改名字</h3>
      <p className="mut" style={{ fontSize: 14, margin: "4px 0 0" }}>會出現在帳本標題（例如「{v || google || "你的名字"}，這段期間…」）和頁首。留空就用 Google 名字「{google}」</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 10 }}>
        <input value={v} onChange={(e) => setV(e.target.value)} maxLength={30} placeholder={google} aria-label="顯示名稱" style={{ maxWidth: 280 }} />
        <button className="btn pri" disabled={pending || locked} onClick={() => start(async () => { const r = await updateDisplayName(v); setMsg(r.error ?? "已儲存 ✓"); })}>{pending ? "儲存中…" : "儲存"}</button>
      </div>
      <p className="mut" style={{ fontSize: 12.5, margin: "8px 0 0" }}>{locked && next ? `名字每週只能改一次，${next.toLocaleDateString("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric" })} 之後才能再改` : "名字每週只能改一次（第一次不限）"}</p>
      {msg ? <p role="status" style={{ fontSize: 14, margin: "8px 0 0" }}>{msg}</p> : null}
    </div>
  );
}
