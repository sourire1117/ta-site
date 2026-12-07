"use client";
import { useState, useTransition } from "react";
import { CATEGORIES, TYPES, type Category, type RecType } from "@/lib/constants";
import { addRecords } from "./actions";

export default function AddForm() {
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // 台北日期
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const form = e.currentTarget;
        start(async () => {
          const r = await addRecords([{
            date: String(f.get("date")),
            company: String(f.get("company")),
            category: f.get("category") as Category,
            type: f.get("type") as RecType,
            amount: Number(f.get("amount")),
            account_size: String(f.get("size") || ""),
            note: String(f.get("note") || ""),
          }]);
          setMsg(r.error ? "❌ " + r.error : "已新增 ✓");
          if (!r.error) form.reset();
        });
      }}
    >
      <h3 style={{ fontSize: 18 }}>手動新增一筆</h3>
      <div className="grid2" style={{ gap: 10 }}>
        <div><label htmlFor="date">日期</label><input id="date" name="date" type="date" defaultValue={today} required /></div>
        <div><label htmlFor="company">公司</label><input id="company" name="company" placeholder="例如 FTMO" required /></div>
        <div><label htmlFor="category">總分類</label><select id="category" name="category">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label htmlFor="type">類型</label><select id="type" name="type">{TYPES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label htmlFor="amount">金額（美金，填正數就好）</label><input id="amount" name="amount" type="number" step="0.01" min="0" required /></div>
        <div><label htmlFor="size">帳戶規模</label><input id="size" name="size" placeholder="例如 100K" /></div>
      </div>
      <label htmlFor="note">備註</label><input id="note" name="note" placeholder="例如 發票號碼" />
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12 }}>
        <button className="btn pri" disabled={pending}>{pending ? "儲存中…" : "新增"}</button>
        <span role="status" className="mut" style={{ fontSize: 14 }}>{msg}</span>
      </div>
    </form>
  );
}
