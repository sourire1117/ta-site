"use client";
// PropFirm 分級榜（OP.GG 風格）：OP → T1 → T2 → T3 → T4
import DealBadge from "@/components/DealBadge";
import Link from "next/link";
import { useState } from "react";
import { TIERS, type Firm } from "@/lib/firms";
import Stars from "@/components/Stars";
import FirmLogo from "@/components/FirmLogo";
import { askLogin } from "@/components/LoginModal";

export default function FirmList({ firms, loggedIn = true, initial }: { firms: Firm[]; loggedIn?: boolean; initial?: string }) {
  const lock = (slug: string) => (e: React.MouseEvent) => { if (!loggedIn) { e.preventDefault(); askLogin(`/firms/${slug}`); } };
  const [f, setF] = useState<"all" | "期貨" | "CFD" | "加密貨幣">((["期貨", "CFD", "加密貨幣"] as const).find((c) => c === initial) ?? "all");
  const [copied, setCopied] = useState("");
  const [q, setQ] = useState("");
  // 搜尋：公司名稱、折扣碼、規則重點（例如「靜態回撤」「無每日虧損」「一致性」）
  const qq = q.trim().toLowerCase();
  const hit = (x: Firm) => !qq || [x.name, x.code, x.cat, ...(x.checks ?? []).map((c) => `${c[0]} ${c[2] ?? ""}`), ...(x.programs ?? []).map((p) => p.type)].join(" ").toLowerCase().includes(qq);
  const list = firms.filter((x) => (f === "all" || x.cat === f) && hit(x));
  return (
    <>
      <label className="firm-search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋公司或規則，例如 FTMO、靜態回撤、無每日虧損、一致性" aria-label="搜尋 PropFirm" />
        {q ? <button type="button" onClick={() => setQ("")} aria-label="清除">×</button> : null}
      </label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }} role="group" aria-label="類別" className="filter-row">
        {([["all", "全部"], ["期貨", "期貨"], ["CFD", "CFD／外匯"], ["加密貨幣", "加密貨幣"]] as const).map(([k, l]) => (
          <button key={k} className="btn sm" aria-pressed={f === k} onClick={() => setF(k)}
            style={f === k ? { background: "var(--acc)", color: "#fff", borderColor: "var(--acc)" } : undefined}>{l}（{k === "all" ? firms.length : firms.filter((x) => x.cat === k).length}）</button>
        ))}
        <span className="mut" style={{ marginLeft: "auto", fontSize: 13 }}>共 {list.length} 家接受台灣交易員 · 評分與資料來源見頁面最下方</span>
      </div>
      {qq && !list.length ? <div className="card mut" style={{ textAlign: "center" }}>找不到「{q}」，換個關鍵字試試，例如公司名稱或「回撤」「出金」</div> : null}
      {TIERS.map(({ t, desc }) => {
        const rows = list.filter((x) => x.tier === t);
        if (!rows.length) return null;
        return (
          <section key={t} className={`tier-row tier-${t}`}>
            <div className="tier-badge"><span>{t}</span><small>{desc}</small></div>
            <div className="tier-list">
              {rows.map((x) => (
                <div className="firm" key={x.slug}>
                  <FirmLogo firm={x} />
                  <div>
                    <h3><Link href={`/firms/${x.slug}`} onClick={lock(x.slug)} style={{ color: "var(--ink)", textDecoration: "none" }}>{x.name}</Link>{x.partner ? <span className="partner-tag">TA 合作</span> : null}</h3>
                    <div className="sub">{x.cat} · {x.plan}</div>
                    <div style={{ marginTop: 4 }}><Stars r={x.rating} compact /></div>
                    {x.tierNote ? <div className="tier-note">ⓘ {x.tierNote}</div> : null}
                  </div>
                  <div className="checks">{x.checks.map(([tt, ok, d]) => <span className="ck" key={tt} title={d}><b style={{ color: ok ? "var(--pos)" : "var(--neg)" }}>{ok ? "✔" : "✘"}</b> {tt}</span>)}</div>
                  <div className="side">
                    {x.partner ? <span className="ref-note sm">含推薦連結</span> : null}
                    {x.code && x.deal ? <DealBadge code={x.code} deal={x.deal} /> : x.code ? (
                      <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(x.code); setCopied(x.code); }}>{copied === x.code ? "已複製 ✓" : `折扣碼 ${x.code}`}</button>
                    ) : <span className="mut" style={{ fontSize: 13, textAlign: "center" }}>折扣碼即將上架</span>}
                    <Link className="btn pri sm" href={`/firms/${x.slug}`} onClick={lock(x.slug)}>看詳細規則</Link>
                    <a className="btn light sm" href={x.url} target="_blank" rel={x.code ? "noopener sponsored" : "noopener noreferrer"}>{x.official === false ? "更多資料" : "官網"}</a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
