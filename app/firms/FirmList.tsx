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
  const list = firms.filter((x) => f === "all" || x.cat === f);
  return (
    <>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14, alignItems: "center" }} role="group" aria-label="類別">
        {([["all", "全部"], ["期貨", "期貨"], ["CFD", "CFD／外匯"], ["加密貨幣", "加密貨幣"]] as const).map(([k, l]) => (
          <button key={k} className="btn sm" aria-pressed={f === k} onClick={() => setF(k)}
            style={f === k ? { background: "var(--acc)", color: "#fff", borderColor: "var(--acc)" } : undefined}>{l}（{k === "all" ? firms.length : firms.filter((x) => x.cat === k).length}）</button>
        ))}
        <span className="mut" style={{ marginLeft: "auto", fontSize: 13 }}>共 {list.length} 家接受台灣交易員 · 評分與資料來源見頁面最下方</span>
      </div>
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
                    <h3><Link href={`/firms/${x.slug}`} onClick={lock(x.slug)} style={{ color: "var(--ink)", textDecoration: "none" }}>{x.name}</Link></h3>
                    <div className="sub">{x.cat} · {x.plan}</div>
                    <div style={{ marginTop: 4 }}><Stars r={x.rating} compact /></div>
                  </div>
                  <div className="checks">{x.checks.map(([tt, ok, d]) => <span className="ck" key={tt} title={d}><b style={{ color: ok ? "var(--pos)" : "var(--neg)" }}>{ok ? "✔" : "✘"}</b> {tt}</span>)}</div>
                  <div className="side">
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
