"use client";
import { useRef, useState, useTransition } from "react";
import { CATEGORIES, TYPES_BY_CAT, type Category } from "@/lib/constants";
import { addRecords, type NewRec } from "./actions";

type Row = NewRec & { confidence?: string; keep: boolean };

export default function AIUpload() {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [saving, start] = useTransition();

  // 選好檔案就直接開始辨識（不用再多按一次）
  const pick = (list: FileList | null) => {
    const ok = [...(list ?? [])].filter((f) => /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/.test(f.type) && f.size <= 5e6).slice(0, 10);
    setFiles(ok);
    if (!ok.length) { setMsg("只支援圖片或 PDF，每個 5MB 以內"); return; }
    run(ok);
  };

  const run = async (files: File[]) => {
    if (!files.length) return;
    setBusy(true); setMsg("AI 辨識中…");
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    try {
      const res = await fetch("/api/extract", { method: "POST", body: fd });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "辨識失敗");
      setRows((j.records as NewRec[]).map((r) => ({ ...r, keep: true })));
      setMsg(j.records.length ? `找到 ${j.records.length} 筆，確認後再存檔` : "這些檔案裡沒有找到可記錄的金額");
    } catch (e) {
      setMsg("⚠ " + (e as Error).message);
    } finally { setBusy(false); }
  };

  const set = (i: number, k: keyof Row, v: unknown) => setRows((rs) => rs.map((r, j) => {
    if (j !== i) return r;
    const n = { ...r, [k]: v } as Row;
    // 換分類時，類型若不適用（例如考試選了餘額）就換成該分類的第一個
    const ok = TYPES_BY_CAT[n.category as Category] ?? [];
    if (k === "category" && !ok.includes(n.type as never)) (n as Record<string, unknown>).type = ok[0];
    return n;
  }));

  return (
    <div className="card ai2">
      <h3 className="add2-h">丟給 TA 記帳</h3>
      <button
        type="button"
        className={"drop2" + (over ? " over" : "") + (busy ? " busy" : "")}
        onClick={() => !busy && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files); }}
        disabled={busy}
      >
        <span className="drop2-ic" aria-hidden="true">
          {busy ? <span className="drop2-spin" /> : <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5" /><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></svg>}
        </span>
        <b>{busy ? `AI 正在讀 ${files.length} 個檔案…` : "點這裡或把檔案拖進來"}</b>
        <small>{busy ? "大約 10～30 秒" : "發票、出金通知、券商報表的截圖或 PDF，一次最多 10 個"}</small>
      </button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" multiple hidden onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
      {msg ? <p role="status" className={"drop2-msg" + (msg.startsWith("⚠") ? " bad" : "")}>{msg}</p> : null}
      {rows.length ? (
        <div className="scroll" style={{ marginTop: 12 }}>
          <table>
            <thead><tr><th>存</th><th>日期</th><th>公司</th><th>分類</th><th>類型</th><th className="r">金額</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} style={r.confidence === "low" ? { background: "#cbb07a14" } : undefined}>
                  <td><input type="checkbox" checked={r.keep} onChange={(e) => set(i, "keep", e.target.checked)} style={{ minHeight: 0, width: 18 }} aria-label="要存這筆" /></td>
                  <td><input type="date" value={r.date} onChange={(e) => set(i, "date", e.target.value)} /></td>
                  <td><input value={r.company} onChange={(e) => set(i, "company", e.target.value)} /></td>
                  <td><select value={r.category} onChange={(e) => set(i, "category", e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></td>
                  <td><select value={r.type} onChange={(e) => set(i, "type", e.target.value)}>{(TYPES_BY_CAT[r.category as Category] ?? []).map((c) => <option key={c}>{c}</option>)}</select></td>
                  <td><input type="number" step="0.01" value={r.amount} onChange={(e) => set(i, "amount", Number(e.target.value))} style={{ textAlign: "right" }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mut" style={{ fontSize: 13 }}>找到 {rows.length} 筆，黃底的是 AI 比較沒把握的，請特別檢查；不要的取消勾選</p>
          <button className="btn pri" disabled={saving} onClick={() => start(async () => {
            const keep = rows.filter((r) => r.keep).map(({ keep, confidence, ...r }) => r);
            const res = await addRecords(keep);
            if (res.error) setMsg("⚠ " + res.error); else { setRows([]); setFiles([]); setMsg(`已存 ${keep.length} 筆 ✓`); }
          })}>{saving ? "存檔中…" : "確認存檔"}</button>
        </div>
      ) : (
        <ol className="steps3">
          <li><span>1</span>上傳截圖</li>
          <li><span>2</span>AI 讀出金額</li>
          <li><span>3</span>確認後存檔</li>
        </ol>
      )}
      <p className="drop2-safe">🔒 檔案只拿來辨識，不會存在網站上；姓名、地址、卡號都不會被記錄</p>
    </div>
  );
}
