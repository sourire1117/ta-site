"use client";
import { Fragment, useState, useTransition } from "react";
import { CATEGORIES, TYPES_BY_CAT, fmtTWD, fmtUSD, type Category, type Rec, type RecType } from "@/lib/constants";
import { deleteRecord, deleteRecords, updateRecord } from "./actions";
import { askLogin } from "@/components/LoginModal";

export default function RecordTable({ rows, incomeTypes, demo = false, stale = [] }: { rows: Rec[]; incomeTypes: RecType[]; demo?: boolean; stale?: string[] }) {
  const [pending, start] = useTransition();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const old = new Set(stale);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
  const [edit, setEdit] = useState<{ id: string; date: string; company: string; category: Category; type: RecType; amount: string; size: string; note: string } | null>(null);
  const [err, setErr] = useState("");
  const startEdit = (r: Rec) => {
    if (demo) return askLogin("/ledger");
    // 金額一律顯示成正數；退款這種反方向的紀錄才會是負數
    const amt = incomeTypes.includes(r.type) ? r.usd : -r.usd;
    setErr(""); setEdit({ id: r.id, date: r.date, company: r.company, category: r.category as Category, type: r.type, amount: String(Math.round(amt * 100) / 100), size: r.account_size ?? "", note: r.note ?? "" });
  };
  const save = () => {
    if (!edit) return;
    start(async () => {
      const res = await updateRecord(edit.id, { date: edit.date, company: edit.company, category: edit.category, type: edit.type, amount: Number(edit.amount), account_size: edit.size, note: edit.note });
      if (res.error) setErr(res.error); else setEdit(null);
    });
  };
  if (!rows.length) return <p className="mut">還沒有紀錄。上傳一張發票，或手動新增一筆。</p>;
  if (!open) return <button type="button" className="btn" onClick={() => setOpen(true)}>展開資金紀錄（共 {rows.length} 筆）</button>;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(page, pages - 1);
  const view = rows.slice(p * size, p * size + size);
  const nums = [...new Set([0, p - 1, p, p + 1, pages - 1])].filter((n) => n >= 0 && n < pages).sort((a, b) => a - b);
  const allOnPage = view.length > 0 && view.every((r) => sel.has(r.id));
  const toggle = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const togglePage = () => setSel((s) => { const n = new Set(s); view.forEach((r) => (allOnPage ? n.delete(r.id) : n.add(r.id))); return n; });
  const bulkDelete = () => {
    if (demo) return askLogin("/ledger");
    if (!sel.size || !confirm(`一次刪除選取的 ${sel.size} 筆紀錄？刪除後無法復原。`)) return;
    start(async () => { const r = await deleteRecords([...sel]); if (!r.error) setSel(new Set()); else alert(r.error); });
  };
  return (
    <div>
    {sel.size ? (
      <div className="bulk-bar" role="region" aria-label="批次操作">
        <span>已選 <b>{sel.size}</b> 筆</span>
        <button type="button" className="btn sm" onClick={() => setSel(new Set(rows.map((r) => r.id)))}>全選 {rows.length} 筆</button>
        <button type="button" className="btn sm" onClick={() => setSel(new Set())}>取消選取</button>
        <button type="button" className="btn sm danger" disabled={pending} onClick={bulkDelete}>{pending ? "刪除中…" : `刪除 ${sel.size} 筆`}</button>
      </div>
    ) : null}
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 8 }}>
      <span className="mut" style={{ fontSize: 14 }}>共 {rows.length} 筆 · 第 {p * size + 1}–{Math.min(rows.length, p * size + size)} 筆</span>
      <span style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center", fontSize: 14 }} className="mut">每頁
        {[10, 20].map((n) => <button key={n} type="button" className="btn sm" aria-pressed={size === n} onClick={() => { setSize(n); setPage(0); }}
          style={size === n ? { background: "var(--soft)", borderColor: "#bcd0ee", color: "var(--acc2)", fontWeight: 600 } : undefined}>{n} 筆</button>)}
        <button type="button" className="btn sm" onClick={() => setOpen(false)}>收起</button>
      </span>
    </div>
    <div className="scroll">
      <table>
        <thead><tr><th className="ck-col"><input type="checkbox" aria-label="選取這一頁" checked={allOnPage} onChange={togglePage} /></th><th>日期</th><th>公司</th><th>分類</th><th>類型</th><th className="r">金額</th><th>規模</th><th>備註</th><th></th></tr></thead>
        <tbody>
          {view.map((r) => (
            <Fragment key={r.id}>
            <tr className={(sel.has(r.id) ? "is-sel " : "") + (old.has(r.id) ? "is-stale" : "")}>
              <td className="ck-col"><input type="checkbox" aria-label={`選取 ${r.date} ${r.company}`} checked={sel.has(r.id)} onChange={() => toggle(r.id)} /></td>
              <td className="num">{r.date}</td>
              <td>{r.company}</td>
              <td className="mut">{r.category}</td>
              <td><span className="pill">{r.type}</span>{old.has(r.id) ? <small className="stale-tag" title="同一家券商有更新的餘額，這筆不計入">已被新餘額取代</small> : null}</td>
              <td className={"r num " + (r.type === "券商餘額" ? "blu" : incomeTypes.includes(r.type) ? "pos" : "neg")}>{fmtUSD(r.usd)} <small style={{ fontSize: 11, opacity: .7 }}>USD</small><br /><small className="mut" style={{ fontSize: 12 }}>{fmtTWD(r.usd)}</small></td>
              <td className="mut">{r.account_size}</td>
              <td className="mut" style={{ fontSize: 13 }}>{r.note}</td>
              <td className="row-act"><button className="btn sm" disabled={pending} aria-label={`編輯 ${r.date} ${r.company}`} onClick={() => (edit?.id === r.id ? setEdit(null) : startEdit(r))}>{edit?.id === r.id ? "取消" : "編輯"}</button><button className="btn sm" disabled={pending} aria-label={`刪除 ${r.date} ${r.company}`} onClick={() => { if (demo) return askLogin("/ledger"); if (confirm(`刪除 ${r.date} ${r.company} ${fmtUSD(r.usd)} USD？`)) start(async () => { await deleteRecord(r.id); }); }}>刪除</button></td>
            </tr>
            {edit?.id === r.id ? (
              <tr className="edit-row"><td colSpan={9}>
                <div className="edit-grid">
                  <label>日期<input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></label>
                  <label>公司<input value={edit.company} onChange={(e) => setEdit({ ...edit, company: e.target.value })} /></label>
                  <label>分類<select value={edit.category} onChange={(e) => { const c = e.target.value as Category; setEdit({ ...edit, category: c, type: TYPES_BY_CAT[c].includes(edit.type) ? edit.type : TYPES_BY_CAT[c][0] }); }}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
                  <label>類型<select value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value as RecType })}>{TYPES_BY_CAT[edit.category].map((c) => <option key={c}>{c}</option>)}</select></label>
                  <label>金額（USD，填正數）<input type="number" step="0.01" value={edit.amount} onChange={(e) => setEdit({ ...edit, amount: e.target.value })} /></label>
                  <label>帳戶規模<input value={edit.size} placeholder="例如 100K" onChange={(e) => setEdit({ ...edit, size: e.target.value })} /></label>
                  <label className="wide">備註<input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></label>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 10 }}>
                  <button type="button" className="btn pri sm" disabled={pending} onClick={save}>{pending ? "儲存中…" : "儲存"}</button>
                  <button type="button" className="btn sm" onClick={() => setEdit(null)}>取消</button>
                  {err ? <span role="alert" className="neg" style={{ fontSize: 13 }}>{err}</span> : <span className="mut" style={{ fontSize: 12.5 }}>金額填正數就好，系統會依類型自動判斷是花費還是收入。</span>}
                </div>
              </td></tr>
            ) : null}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
    <nav aria-label="資金紀錄分頁" style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginTop: 12 }}>
      <button type="button" className="btn sm" disabled={p === 0} onClick={() => setPage(p - 1)}>‹ 上一頁</button>
      {nums.map((n, i) => (
        <span key={n} style={{ display: "contents" }}>
          {i && n - nums[i - 1] > 1 ? <span className="mut" style={{ alignSelf: "center" }}>…</span> : null}
          <button type="button" className="btn sm" aria-current={n === p ? "page" : undefined} onClick={() => setPage(n)}
            style={n === p ? { background: "var(--acc)", color: "#fff", borderColor: "var(--acc)" } : undefined}>{n + 1}</button>
        </span>
      ))}
      <button type="button" className="btn sm" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>下一頁 ›</button>
    </nav>
    </div>
  );
}
