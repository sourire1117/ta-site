"use client";
import Link from "next/link";
import { useState } from "react";
import type { Firm } from "@/lib/firms";

export default function FirmList({ firms }: { firms: Firm[] }) {
  const [f, setF] = useState<"all" | "期貨" | "CFD">("all");
  const [copied, setCopied] = useState("");
  return (
    <>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }} role="group" aria-label="類別">
        {([["all", "全部"], ["期貨", "期貨"], ["CFD", "CFD／外匯"]] as const).map(([k, l]) => (
          <button key={k} className={"btn sm" + (f === k ? " light" : "")} aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>
        ))}
      </div>
      {firms.map((x, i) => ({ x, i })).filter(({ x }) => f === "all" || x.cat === f).map(({ x, i }) => (
        <div className="firm" key={x.name}>
          <div className={"rank" + (i < 3 ? " top" : "")}>{i + 1}</div>
          <div className="mono"><img src={`/logos/${x.logo}.png`} alt={`${x.name} logo`} /></div>
          <div><h3><Link href={`/firms/${x.slug}`} style={{ color: "var(--ink)", textDecoration: "none" }}>{x.name}</Link></h3><div className="sub">{x.cat} · {x.plan}</div></div>
          <div className="checks">{x.checks.map(([t, ok, d]) => <span className="ck" key={t} title={d}><b style={{ color: ok ? "var(--pos)" : "var(--neg)" }}>{ok ? "✔" : "✘"}</b> {t}</span>)}</div>
          <div className="side">
            {x.code ? (
              <button className="btn sm" onClick={() => { navigator.clipboard?.writeText(x.code); setCopied(x.code); }}>{copied === x.code ? "已複製 ✓" : `折扣碼 ${x.code}`}</button>
            ) : <span className="mut" style={{ fontSize: 13, textAlign: "center" }}>折扣碼即將上架</span>}
            <Link className="btn pri sm" href={`/firms/${x.slug}`}>看詳細規則</Link>
            <a className="btn light sm" href={x.url} target="_blank" rel="noopener noreferrer">官網</a>
            {x.uses ? <span className="mut" style={{ fontSize: 12, textAlign: "center" }}>本月 {x.uses} 次使用</span> : null}
          </div>
        </div>
      ))}
    </>
  );
}
