"use client";
import { useState } from "react";
import { CATEGORIES, TYPES, typeOk, type Category, type RecType } from "@/lib/constants";
import { addRecords, type NewRec } from "./actions";

// 匯入舊資料：欄位 日期, 公司, 總分類, 類型, 金額USD, 帳戶規模, 備註
function parse(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

export default function CsvImport() {
  const [msg, setMsg] = useState("");
  return (
    <details className="card" style={{ marginTop: 18 }}>
      <summary style={{ cursor: "pointer", fontWeight: 600 }}>匯入 CSV（從 Notion 或舊網站搬資料）</summary>
      <p className="mut" style={{ fontSize: 14 }}>欄位順序：日期, 公司, 總分類, 類型, 金額USD, 帳戶規模, 備註。第一列是標題。金額填正數；退款填負數。</p>
      <input type="file" accept=".csv,text/csv" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        const rows = parse((await f.text()).replace(/^﻿/, "")).slice(1);
        const recs: NewRec[] = []; let bad = 0;
        for (const [date, company, category, type, usd, size, note] of rows) {
          const d = (date || "").trim().replace(/\//g, "-");
          if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !CATEGORIES.includes(category as Category) || !TYPES.includes(type as RecType) || !typeOk(category as Category, type as RecType) || !Number.isFinite(Number(usd))) { bad++; continue; }
          recs.push({ date: d, company, category: category as Category, type: type as RecType, amount: Number(usd), account_size: size, note });
        }
        let done = 0;
        for (let i = 0; i < recs.length; i += 200) {
          setMsg(`匯入中… ${done}/${recs.length}`);
          const r = await addRecords(recs.slice(i, i + 200));
          if (r.error) { setMsg("⚠ " + r.error); return; }
          done += Math.min(200, recs.length - i);
        }
        setMsg(`已匯入 ${done} 筆 ✓${bad ? `，略過 ${bad} 筆格式不對的` : ""}`);
        e.target.value = "";
      }} />
      <p role="status" className="mut" style={{ fontSize: 14 }}>{msg}</p>
    </details>
  );
}
