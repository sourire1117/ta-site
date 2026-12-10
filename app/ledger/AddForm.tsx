"use client";
import { useState, useTransition } from "react";
import { CATEGORIES, TYPES_BY_CAT, type Category, type RecType } from "@/lib/constants";
import { addRecords } from "./actions";

type Co = { name: string; category: string };
const NEW = "__new__";

export default function AddForm({ companies }: { companies: Co[] }) {
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // 台北日期
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const [co, setCo] = useState(companies[0]?.name ?? NEW);
  const [cat, setCat] = useState<string>(companies[0]?.category ?? "CFD考試");
  const pick = (v: string) => { setCo(v); const c = companies.find((x) => x.name === v); if (c) setCat(c.category); };
  const groups = CATEGORIES.map((c) => [c, companies.filter((x) => x.category === c)] as const).filter(([, l]) => l.length);
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const form = e.currentTarget;
        const company = co === NEW ? String(f.get("newCompany") || "").trim() : co;
        start(async () => {
          const r = await addRecords([{
            date: String(f.get("date")),
            company,
            category: cat as Category,
            type: f.get("type") as RecType,
            amount: Number(f.get("amount")),
            account_size: String(f.get("size") || ""),
            note: String(f.get("note") || ""),
          }]);
          setMsg(r.error ? "⚠ " + r.error : "已新增 ✓");
          if (!r.error) { form.reset(); if (co === NEW) setCo(company); }
        });
      }}
    >
      <h3 style={{ fontSize: 18 }}>手動新增一筆</h3>
      <div className="grid2" style={{ gap: 10 }}>
        <div><label htmlFor="date">日期</label><input id="date" name="date" type="date" defaultValue={today} required /></div>
        <div>
          <label htmlFor="company">公司</label>
          <select id="company" value={co} onChange={(e) => pick(e.target.value)}>
            {groups.map(([g, list]) => (
              <optgroup key={g} label={g}>{list.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}</optgroup>
            ))}
            <option value={NEW}>＋ 其他公司（自己輸入）</option>
          </select>
        </div>
        {co === NEW ? (
          <div style={{ gridColumn: "1 / -1" }}><label htmlFor="newCompany">新公司名稱</label><input id="newCompany" name="newCompany" placeholder="例如 Apex Trader Funding" required /></div>
        ) : null}
        <div><label htmlFor="category">總分類</label><select id="category" value={cat} onChange={(e) => setCat(e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label htmlFor="type">類型</label><select id="type" name="type" key={cat}>{TYPES_BY_CAT[cat as Category].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label htmlFor="amount">金額（USD）</label><input id="amount" name="amount" type="number" step="0.01" min="0" placeholder="例如 99" required aria-describedby="amount-hint" /><small id="amount-hint" className="mut" style={{ display: "block", fontSize: 12, marginTop: 4, lineHeight: 1.5 }}>一律填正數，不用打「−」號。考試費、重置費會自動算成支出，出金算成收入。</small></div>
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
