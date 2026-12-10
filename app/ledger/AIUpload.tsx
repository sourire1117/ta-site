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

  const pick = (list: FileList | null) => {
    const ok = [...(list ?? [])].filter((f) => /^(image\/(png|jpeg|webp|gif)|application\/pdf)$/.test(f.type) && f.size <= 5e6).slice(0, 10);
    setFiles(ok);
    setMsg(ok.length ? `已選 ${ok.length} 個檔案` : "只支援圖片或 PDF，每個 5MB 以內");
  };

  const run = async () => {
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
    <div className="card">
      <div
        className={"drop" + (over ? " over" : "")}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files); }}
      >
        <h3 style={{ fontSize: 19 }}>丟給 TA 處理</h3>
        <p className="mut" style={{ margin: "6px 0 14px" }}>考試發票、出金證明、券商報表都可以，圖片或 PDF，一次最多 10 個</p>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" multiple hidden onChange={(e) => pick(e.target.files)} />
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn" onClick={() => input.current?.click()}>選擇檔案</button>
          <button className="btn pri" disabled={!files.length || busy} onClick={run}>{busy ? "辨識中…" : "用 AI 辨識"}</button>
        </div>
      </div>
      <p role="status" className="mut" style={{ fontSize: 14, margin: "10px 0 0" }}>{msg}</p>
      <p className="mut" style={{ fontSize: 13, margin: "6px 0 0" }}>檔案只拿來辨識，不會存在網站上；姓名、地址、卡號都不會被記錄。</p>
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
          <p className="mut" style={{ fontSize: 13 }}>黃底的是 AI 比較沒把握的，請特別檢查。</p>
          <button className="btn pri" disabled={saving} onClick={() => start(async () => {
            const keep = rows.filter((r) => r.keep).map(({ keep, confidence, ...r }) => r);
            const res = await addRecords(keep);
            if (res.error) setMsg("⚠ " + res.error); else { setRows([]); setFiles([]); setMsg(`已存 ${keep.length} 筆 ✓`); }
          })}>{saving ? "存檔中…" : "確認存檔"}</button>
        </div>
      ) : (
        <div className="howto">
          <div className="howto-h">怎麼記帳？三步就好</div>
          <ol>
            <li><b>丟檔案</b><span>考試收據、出金通知、券商報表的截圖或 PDF，拖進上面的框，或按「選擇檔案」。</span></li>
            <li><b>AI 辨識</b><span>按「用 AI 辨識」，TA 會讀出日期、公司、金額和類型，列成表格。</span></li>
            <li><b>檢查後存檔</b><span>黃底的欄位請再看一次，沒問題按「確認存檔」，圖表會馬上更新。</span></li>
          </ol>
          <p className="howto-tip">沒有檔案也可以用右邊「手動新增一筆」。券商的「餘額」以最新一筆為準，舊的會自動不計入。</p>
        </div>
      )}
    </div>
  );
}
