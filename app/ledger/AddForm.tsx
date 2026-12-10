"use client";
import { useState, useTransition } from "react";
import { CATEGORIES, INCOME, TYPES_BY_CAT, TWD_RATE, type Category, type RecType } from "@/lib/constants";
import { addRecords } from "./actions";

type Co = { name: string; category: string };
const NEW = "__new__";
const CAT_LABEL: Record<string, string> = { "CFD考試": "CFD 考試", "期貨考試": "期貨考試", "券商Live": "券商", "交易輔助程式": "軟體訂閱" };
const TYPE_LABEL: Record<string, string> = { Propfirm出金: "出金", 券商入金: "入金", 券商出金: "出金", 券商餘額: "目前餘額" };

// 手動新增：選公司 → 點這筆是什麼 → 填金額，其他欄位收在「更多」
export default function AddForm({ companies }: { companies: Co[] }) {
  const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // 台北日期
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const [co, setCo] = useState(companies[0]?.name ?? NEW);
  const [cat, setCat] = useState<Category>((companies[0]?.category as Category) ?? "CFD考試");
  const [type, setType] = useState<RecType>(TYPES_BY_CAT[(companies[0]?.category as Category) ?? "CFD考試"][0]);
  const [cur, setCur] = useState<"USD" | "TWD">("USD"); // 金額可以填美金或新台幣，新台幣會自動換成美金
  const [amt, setAmt] = useState("");
  const [more, setMore] = useState(false);
  const [date, setDate] = useState(today);
  const pickCat = (c: Category) => { setCat(c); if (!TYPES_BY_CAT[c].includes(type)) setType(TYPES_BY_CAT[c][0]); };
  const pick = (v: string) => { setCo(v); const c = companies.find((x) => x.name === v); if (c) pickCat(c.category as Category); };
  const groups = CATEGORIES.map((c) => [c, companies.filter((x) => x.category === c)] as const).filter(([, l]) => l.length);
  const income = INCOME.includes(type);
  const n = Number(amt) || 0;
  const usd = cur === "TWD" ? n / TWD_RATE : n;
  return (
    <form
      className="card add2"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const form = e.currentTarget;
        const company = co === NEW ? String(f.get("newCompany") || "").trim() : co;
        if (!n) { setMsg("⚠ 請填金額"); return; }
        start(async () => {
          const r = await addRecords([{
            date, company, category: cat, type,
            amount: Math.round(usd * 100) / 100,
            account_size: String(f.get("size") || ""),
            note: [String(f.get("note") || ""), cur === "TWD" ? `原幣 NT$${n.toLocaleString("en-US")}` : ""].filter(Boolean).join(" · "),
          }]);
          setMsg(r.error ? "⚠ " + r.error : "已新增 ✓");
          if (!r.error) { form.reset(); setAmt(""); if (co === NEW) setCo(company); }
        });
      }}
    >
      <h3 className="add2-h">手動記一筆</h3>

      <div className="add2-step">
        <span className="add2-no">1</span>
        <div className="add2-f">
          <label htmlFor="company">哪一家？</label>
          <select id="company" value={co} onChange={(e) => pick(e.target.value)}>
            {groups.map(([g, list]) => (
              <optgroup key={g} label={CAT_LABEL[g] ?? g}>{list.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}</optgroup>
            ))}
            <option value={NEW}>＋ 其他公司（自己輸入）</option>
          </select>
          {co === NEW ? <input name="newCompany" placeholder="輸入公司名稱，例如 Apex Trader Funding" required style={{ marginTop: 8 }} /> : null}
          <div className="add2-chips sm" role="group" aria-label="分類">
            {CATEGORIES.map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => pickCat(c)}>{CAT_LABEL[c]}</button>)}
          </div>
        </div>
      </div>

      <div className="add2-step">
        <span className="add2-no">2</span>
        <div className="add2-f">
          <label>這筆是？</label>
          <div className="add2-chips" role="group" aria-label="類型">
            {TYPES_BY_CAT[cat].map((t) => (
              <button key={t} type="button" aria-pressed={type === t} className={INCOME.includes(t) ? "in" : "out"} onClick={() => setType(t)}>
                <i aria-hidden="true">{INCOME.includes(t) ? "↑" : "↓"}</i>{TYPE_LABEL[t] ?? t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="add2-step">
        <span className="add2-no">3</span>
        <div className="add2-f">
          <label htmlFor="amount">多少錢？</label>
          <div className={"add2-amt " + (income ? "in" : "out")}>
            <span className="add2-sign">{income ? "+" : "−"}{cur === "USD" ? "$" : "NT$"}</span>
            <input id="amount" type="number" step="0.01" min="0" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder={cur === "USD" ? "99" : "3200"} required />
            <span className="cur-sw" role="group" aria-label="幣別">
              <button type="button" aria-pressed={cur === "USD"} onClick={() => setCur("USD")}>USD</button>
              <button type="button" aria-pressed={cur === "TWD"} onClick={() => setCur("TWD")}>新台幣</button>
            </span>
          </div>
          <small className="add2-hint">{n ? <>會記成<b className={income ? "pos" : "neg"}>{income ? " 收入 +" : " 支出 −"}${(Math.round(usd * 100) / 100).toLocaleString("en-US")} USD</b>{cur === "TWD" ? `（1 USD = ${TWD_RATE}）` : ""}</> : "填正數就好，收入或支出會依上面的選擇自動判斷"}</small>
        </div>
      </div>

      <button type="button" className="add2-more" aria-expanded={more} onClick={() => setMore(!more)}>
        <span>日期 <b>{date === today ? "今天" : date.replaceAll("-", "/")}</b>{more ? "" : " · 帳戶規模、備註"}</span><span aria-hidden="true">{more ? "收起 ▴" : "更多 ▾"}</span>
      </button>
      <div className="add2-extra" hidden={!more}>
        <div><label htmlFor="date">日期</label><input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value || today)} required /></div>
        <div><label htmlFor="size">帳戶規模</label><input id="size" name="size" placeholder="例如 100K" /></div>
        <div style={{ gridColumn: "1 / -1" }}><label htmlFor="note">備註</label><input id="note" name="note" placeholder="例如 發票號碼" /></div>
      </div>

      <div className="add2-foot">
        <button className="btn pri" disabled={pending}>{pending ? "儲存中…" : "記下這筆"}</button>
        <span role="status" className="mut" style={{ fontSize: 14 }}>{msg}</span>
      </div>
    </form>
  );
}
