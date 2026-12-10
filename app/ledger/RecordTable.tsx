"use client";
import { useState, useTransition } from "react";
import { fmtTWD, fmtUSD, type Rec, type RecType } from "@/lib/constants";
import { deleteRecord, deleteRecords } from "./actions";
import { askLogin } from "@/components/LoginModal";

export default function RecordTable({ rows, incomeTypes, demo = false, stale = [] }: { rows: Rec[]; incomeTypes: RecType[]; demo?: boolean; stale?: string[] }) {
  const [pending, start] = useTransition();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const old = new Set(stale);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(10);
  const [page, setPage] = useState(0);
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
            <tr key={r.id} className={(sel.has(r.id) ? "is-sel " : "") + (old.has(r.id) ? "is-stale" : "")}>
              <td className="ck-col"><input type="checkbox" aria-label={`選取 ${r.date} ${r.company}`} checked={sel.has(r.id)} onChange={() => toggle(r.id)} /></td>
              <td className="num">{r.date}</td>
              <td>{r.company}</td>
              <td className="mut">{r.category}</td>
              <td><span className="pill">{r.type}</span>{old.has(r.id) ? <small className="stale-tag" title="同一家券商有更新的餘額，這筆不計入">已被新餘額取代</small> : null}</td>
              <td className={"r num " + (r.type === "券商餘額" ? "blu" : incomeTypes.includes(r.type) ? "pos" : "neg")}>{fmtUSD(r.usd)} <small style={{ fontSize: 11, opacity: .7 }}>USD</small><br /><small className="mut" style={{ fontSize: 12 }}>{fmtTWD(r.usd)}</small></td>
              <td className="mut">{r.account_size}</td>
              <td className="mut" style={{ fontSize: 13 }}>{r.note}</td>
              <td><button className="btn sm" disabled={pending} aria-label={`刪除 ${r.date} ${r.company}`} onClick={() => { if (demo) return askLogin("/ledger"); if (confirm(`刪除 ${r.date} ${r.company} ${fmtUSD(r.usd)} USD？`)) start(async () => { await deleteRecord(r.id); }); }}>刪除</button></td>
            </tr>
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
