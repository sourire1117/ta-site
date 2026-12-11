"use client";
import { useMemo, useState } from "react";
import { fmtUSD, fmtTWD } from "@/lib/constants";

type Row = { id: string; date: string; company: string; type: string; usd: number; note: string | null; broker?: boolean };
const PERIODS = [["all", "累計全部期間"], ["year", "今年"], ["90", "近 90 天"], ["30", "近 30 天"]] as const;
const COLORS = ["#1e3a5f", "#b5894a", "#7b97b0", "#8a9e86", "#a77c9a", "#c9a86a"];
const PAYOUT = "Propfirm出金";

// 費用種類：考試費＝買帳號；其他費用依備註分出啟用費、月費
const costKind = (r: Row) => {
  if (r.type === "考試費") return "買帳號";
  if (r.type === "重置費") return "重置";
  const n = r.note ?? "";
  if (/啟用|activation/i.test(n)) return "啟用";
  return "其他"; // 月費與其他費用都算其他
};
const initials = (name: string) => {
  const w = name.replace(/[^A-Za-z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (!w.length) return name.slice(0, 2);
  if (w.length === 1) return w[0].slice(0, 3).toUpperCase();
  return w.slice(0, 3).map((x) => x[0]).join("").toUpperCase();
};
const $ = (v: number) => fmtUSD(Math.abs(v));

// 帳本：各家公司回本了嗎＋成本組成（點公司或費用種類展開相關紀錄）
export default function CompanyCompare({ rows, logos = {} }: { rows: Row[]; logos?: Record<string, string> }) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number][0]>("all");
  const [openCo, setOpenCo] = useState<string | null>(null);
  const [openKind, setOpenKind] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const PER = 4; // 每頁 4 家（高度跟右邊成本組成對齊）

  const R = useMemo(() => {
    if (period === "all") return rows;
    const now = new Date(Date.now() + 8 * 3600e3);
    const from = period === "year" ? `${now.getUTCFullYear()}-01-01` : new Date(now.getTime() - Number(period) * 86400e3).toISOString().slice(0, 10);
    return rows.filter((r) => r.date >= from);
  }, [rows, period]);

  const { cos, kinds, gross, refunds } = useMemo(() => {
    const m = new Map<string, { name: string; cost: number; payout: number; n: number; rows: Row[]; broker: boolean; dep: number; wd: number; bal: number }>();
    const k = new Map<string, { name: string; v: number; n: number; rows: Row[] }>();
    const refunds: Row[] = [];
    let gross = 0;
    for (const r of R) {
      const c = m.get(r.company) ?? { name: r.company, cost: 0, payout: 0, n: 0, rows: [] as Row[], broker: false, dep: 0, wd: 0, bal: 0 };
      c.n++; c.rows.push(r);
      if (r.broker) { // 券商：入金算成本，出金＋目前餘額算拿回來的錢（分開記，顯示時寫入金／出金／餘額）
        c.broker = true;
        if (r.usd < 0) { c.cost += -r.usd; c.dep += -r.usd; } else { c.payout += r.usd; if (r.type === "券商餘額") c.bal += r.usd; else c.wd += r.usd; }
        m.set(r.company, c); continue;
      }
      if (r.type === PAYOUT) c.payout += r.usd;
      else if (r.usd < 0) {
        c.cost += -r.usd; gross += -r.usd;
        const name = costKind(r);
        const e = k.get(name) ?? { name, v: 0, n: 0, rows: [] };
        e.v += -r.usd; e.n++; e.rows.push(r); k.set(name, e);
      } else { c.cost -= r.usd; refunds.push(r); } // 退款：從這家公司的成本扣掉
      m.set(r.company, c);
    }
    // 券商的成本＝入金 − 出金 − 目前餘額（只算虧的部分）
    const bk = { name: "券商", v: 0, n: 0, rows: [] as Row[] };
    for (const c of m.values()) {
      const br = c.rows.filter((r) => r.broker);
      if (!br.length) continue;
      const loss = br.reduce((a, r) => a - r.usd, 0);
      if (loss > 0) { bk.v += loss; bk.n += br.length; bk.rows.push(...br); gross += loss; }
    }
    if (bk.v > 0) k.set("券商", bk);
    const cos = [...m.values()].map((c) => ({ ...c, net: c.payout - c.cost, roi: c.cost > 0 ? (c.payout / c.cost) * 100 : c.payout > 0 ? Infinity : 0 }))
      .sort((a, b) => b.net - a.net);
    // 右邊固定五列：買帳號、重置、啟用、其他、券商（沒有的顯示 $0）
    const kinds = ["買帳號", "重置", "啟用", "其他", "券商"].map((name) => k.get(name) ?? { name, v: 0, n: 0, rows: [] as Row[] });
    return { cos, kinds, gross, refunds };
  }, [R]);

  if (!rows.length) return null;
  const pages = Math.max(1, Math.ceil(cos.length / PER));
  const pg = Math.min(page, pages - 1);
  const go = (n: number) => { setPage(Math.max(0, Math.min(pages - 1, n))); setOpenCo(null); };
  const list = (rs: Row[]) => <RecList rows={rs} />;

  return (
    <section className="cmp">
      <div className="cmp-head">
        <div>
          <div className="cmp-eyebrow">錢花在哪裡</div>
          <h2 className="sec-h" style={{ margin: 0 }}>公司與成本比較</h2>
          <p className="sec-sub" style={{ margin: "2px 0 0" }}>點選公司或支出類型，直接看相關紀錄</p>
        </div>
        <select value={period} onChange={(e) => { setPeriod(e.target.value as typeof period); setPage(0); setOpenCo(null); }} aria-label="期間">
          {PERIODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      {!R.length ? <div className="card mut" style={{ marginTop: 12 }}>這段期間沒有考試或券商紀錄</div> : (
        <div className={"cmp-grid" + (openCo || openKind ? " opened" : "")}>
          <div className="card cmp-card">
            <div className="cmp-card-h"><b>各家公司回本了嗎</b><span className="mut">{cos.length} 家 · 依淨結果排序</span></div>
            <div className="cmp-page" key={`${period}-${pg}`}>
            {cos.slice(pg * PER, pg * PER + PER).map((c) => {
              const on = openCo === c.name;
              const pct = Number.isFinite(c.roi) ? Math.round(c.roi) : null;
              return (
                <div key={c.name} className={"cmp-co" + (on ? " on" : "")}>
                  <button type="button" className="cmp-row" onClick={() => setOpenCo(on ? null : c.name)} aria-expanded={on}>
                    {logos[c.name] ? <span className="cmp-badge img"><img src={logos[c.name]} alt="" /></span> : <span className="cmp-badge">{initials(c.name)}</span>}
                    <span className="cmp-main">
                      <b>{c.name}</b>
                      <small>{c.broker ? <>入金 {$(c.dep)} · 出金 {$(c.wd)} · 餘額 {$(c.bal)}</> : <>成本 {$(c.cost)} · 出金 {$(c.payout)}</>}</small>
                      <span className="cmp-bar"><i style={{ width: `${Math.min(100, pct ?? 100)}%`, background: c.net >= 0 ? "#3d8a6a" : "#c2a27a" }} /></span>
                      <small>{c.broker ? (c.dep > 0 ? `（出金＋餘額）÷ 入金 ${pct}%` : "還沒有入金紀錄") : `回本 ${pct == null ? "∞" : `${pct}%`}`} · {c.n} 筆紀錄</small>
                    </span>
                    <span className="cmp-side">
                      <b className={"num cmp-amt " + (c.net >= 0 ? "pos" : "neg")}>{c.net >= 0 ? "+" : "-"}{$(c.net)}<em>USD</em></b>
                      <small className={"num " + (c.net >= 0 ? "pos" : "neg")}>{c.net >= 0 ? "+" : "-"}{fmtTWD(Math.abs(c.net))}</small>
                      <small>{c.broker ? (c.net >= 0 ? "帳面獲利" : "帳面虧損") : c.net >= 0 ? "淨收入" : `還差 ${$(c.net)}`}</small>
                      <span className="cmp-arrow" aria-hidden="true">↗</span>
                    </span>
                  </button>
                  {on ? list(c.rows) : null}
                </div>
              );
            })}
            </div>
            {pages > 1 ? (
              <div className="cmp-pager">
                <button type="button" onClick={() => go(pg - 1)} disabled={pg === 0} aria-label="上一頁">‹</button>
                <span className="cmp-dots">{Array.from({ length: pages }, (_, i) => <button key={i} type="button" className={i === pg ? "on" : ""} onClick={() => go(i)} aria-label={`第 ${i + 1} 頁`} />)}</span>
                <span className="cmp-pnum">{pg + 1} / {pages}</span>
                <button type="button" onClick={() => go(pg + 1)} disabled={pg === pages - 1} aria-label="下一頁">›</button>
              </div>
            ) : null}
          </div>
          <div className="card cmp-card">
            <div className="cmp-card-h"><b>成本組成</b><span className="cmp-total"><b className="num neg">-{$(gross)}<em>USD</em></b><small className="num">-{fmtTWD(gross)}</small></span></div>
            <div className="cmp-stack">
              {kinds.map((k, i) => k.v <= 0 ? null : <i key={k.name} title={`${k.name} ${$(k.v)}`} style={{ flex: k.v, background: COLORS[i % COLORS.length] }} />)}
            </div>
            {kinds.map((k, i) => {
              const on = openKind === k.name;
              return (
                <div key={k.name} className={"cmp-kind" + (on ? " on" : "")}>
                  <button type="button" className="cmp-krow" onClick={() => setOpenKind(on ? null : k.name)} aria-expanded={on}>
                    <span className="cmp-dot" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="cmp-main"><b>{k.name}</b><small>{k.n} 筆 · {gross ? Math.round((k.v / gross) * 100) : 0}%</small></span>
                    <span className="cmp-kamt">
                      <b className={"num " + (k.v > 0 ? "neg" : "mut")}>{k.v > 0 ? "-" : ""}{$(k.v)}<em>USD</em></b>
                      <small className="num">{k.v > 0 ? `-${fmtTWD(k.v)}` : fmtTWD(0)}</small>
                    </span>
                    <span className="cmp-arrow" aria-hidden="true">↗</span>
                  </button>
                  {on ? list(k.rows) : null}
                </div>
              );
            })}
            <p className="cmp-fine">券商成本＝入金 − 出金 − 目前餘額，只算虧損的部分</p>
            {refunds.length ? (
              <div className="cmp-refund">
                <p className="mut">退款另列，已在公司淨成本中扣除</p>
                <button type="button" className="cmp-link" onClick={() => setOpenKind(openKind === "__refund" ? null : "__refund")}>{openKind === "__refund" ? "收起退款" : `查看退款（${refunds.length} 筆）`} →</button>
                {openKind === "__refund" ? list(refunds) : null}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}

// 展開後的資金紀錄：新到舊，每頁 5 筆，可以翻頁
function RecList({ rows }: { rows: Row[] }) {
  const [pg, setPg] = useState(0);
  const PER = 5;
  const sorted = useMemo(() => [...rows].sort((a, b) => b.date.localeCompare(a.date)), [rows]);
  const pages = Math.max(1, Math.ceil(sorted.length / PER));
  const p = Math.min(pg, pages - 1);
  if (!sorted.length) return <div className="cmp-recs"><p className="mut cmp-empty">這段期間沒有紀錄</p></div>;
  return (
    <div className="cmp-recs">
      <div className="cmp-recs-h"><span>資金紀錄</span><span className="mut">共 {sorted.length} 筆</span></div>
      <div className="cmp-recs-list" key={p}>
        {sorted.slice(p * PER, p * PER + PER).map((r) => (
          <div key={r.id} className="cmp-rec">
            <span className="cmp-rd num">{r.date.replaceAll("-", "/")}</span>
            <span className="cmp-rm"><b>{r.company}</b><small>{r.type}{r.note ? ` · ${r.note}` : ""}</small></span>
            <span className="cmp-rv">
              <b className={"num " + (r.usd < 0 ? "neg" : "pos")}>{r.usd < 0 ? "-" : "+"}{fmtUSD(Math.abs(r.usd))}<em>USD</em></b>
              <small className="num">{r.usd < 0 ? "-" : "+"}{fmtTWD(Math.abs(r.usd))}</small>
            </span>
          </div>
        ))}
      </div>
      {pages > 1 ? (
        <div className="cmp-pager mini">
          <button type="button" onClick={(e) => { e.stopPropagation(); setPg(p - 1); }} disabled={p === 0} aria-label="上一頁">‹</button>
          <span className="cmp-pnum">{p + 1} / {pages}</span>
          <button type="button" onClick={(e) => { e.stopPropagation(); setPg(p + 1); }} disabled={p === pages - 1} aria-label="下一頁">›</button>
        </div>
      ) : null}
    </div>
  );
}
