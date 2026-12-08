"use client";
import { useTransition } from "react";
import { fmtTWD, fmtUSD, type Rec, type RecType } from "@/lib/constants";
import { deleteRecord } from "./actions";

export default function RecordTable({ rows, incomeTypes }: { rows: Rec[]; incomeTypes: RecType[] }) {
  const [pending, start] = useTransition();
  if (!rows.length) return <p className="mut">還沒有紀錄。上傳一張發票，或手動新增一筆。</p>;
  return (
    <div className="scroll">
      <table>
        <thead><tr><th>日期</th><th>公司</th><th>分類</th><th>類型</th><th className="r">金額</th><th>規模</th><th>備註</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="num">{r.date}</td>
              <td>{r.company}</td>
              <td className="mut">{r.category}</td>
              <td><span className="pill">{r.type}</span></td>
              <td className={"r num " + (r.type === "券商餘額" ? "blu" : incomeTypes.includes(r.type) ? "pos" : "neg")}>{fmtUSD(r.usd)} <small style={{ fontSize: 11, opacity: .7 }}>USD</small><br /><small className="mut" style={{ fontSize: 12 }}>{fmtTWD(r.usd)}</small></td>
              <td className="mut">{r.account_size}</td>
              <td className="mut" style={{ fontSize: 13 }}>{r.note}</td>
              <td><button className="btn sm" disabled={pending} aria-label={`刪除 ${r.date} ${r.company}`} onClick={() => { if (confirm(`刪除 ${r.date} ${r.company} ${fmtUSD(r.usd)}？`)) start(async () => { await deleteRecord(r.id); }); }}>刪除</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
