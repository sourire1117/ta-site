"use client";
import Icon from "@/components/Icon";
import Link from "next/link";
import { useState } from "react";
import { TAGS, BTIERS, type Broker, type Tag } from "@/lib/brokers";
import Stars from "@/components/Stars";

export default function BrokerList({ list, initial }: { list: Broker[]; initial?: string }) {
  // 「券商」＝外匯 CFD＋期貨一起看
  type F = Tag | "全部" | "券商";
  const init = initial === "下單軟體" || initial === "輔助程式" ? "下單軟體／輔助程式" : initial; // 舊網址相容
  const [tag, setTag] = useState<F>(init === "券商" ? "券商" : TAGS.includes(init as Tag) ? (init as Tag) : "全部");
  const shown = tag === "全部" ? list : tag === "券商" ? list.filter((b) => b.tags.includes("期貨") || b.tags.includes("外匯 CFD")) : list.filter((b) => b.tags.includes(tag));
  const count = (t: Tag) => list.filter((b) => b.tags.includes(t)).length;
  const active = { background: "var(--acc)", borderColor: "var(--acc)", color: "#fff", fontWeight: 600 };
  return (
    <>
      <div role="group" aria-label="分類" className="filter-row" style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        <button type="button" className="btn sm" aria-pressed={tag === "全部"} onClick={() => setTag("全部")} style={tag === "全部" ? active : undefined}>全部（{list.length}）</button>
        <button type="button" className="btn sm" aria-pressed={tag === "券商"} onClick={() => setTag("券商")} style={tag === "券商" ? active : undefined}>外匯／期貨券商（{list.filter((b) => b.tags.includes("期貨") || b.tags.includes("外匯 CFD")).length}）</button>
        {(["加密貨幣", "下單軟體／輔助程式"] as Tag[]).map((t) => (
          <button key={t} type="button" className="btn sm" aria-pressed={tag === t} onClick={() => setTag(t)} style={tag === t ? active : undefined}>{t}（{count(t)}）</button>
        ))}
      </div>
      {BTIERS.map(({ t, desc }) => {
        const rows = shown.filter((b) => b.tier === t).sort((a, b) => Number(!!b.partner) - Number(!!a.partner) || (b.rating?.count ?? 0) - (a.rating?.count ?? 0));
        if (!rows.length) return null;
        return (
      <section key={t} className={`tier-row tier-${t}`}>
      <div className="tier-badge"><span>{t}</span><small>{desc}</small></div>
      <div className="grid2">
        {rows.map((b) => (
          <article key={b.name} className="card bcard" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <div className="mono" style={{ width: 46, height: 46, display: "grid", placeItems: "center", flex: "none" }}><img src={`/brokers/${b.logo}.png`} alt={`${b.name} logo`} width={46} height={46} style={{ objectFit: "contain" }} /></div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: 18 }}><Link href={`/brokers/${b.logo}`} style={{ color: "var(--ink)", textDecoration: "none" }}>{b.name}</Link>{b.partner ? <span className="partner-tag">TA 合作</span> : null}</h3>
                {b.partner && b.invite ? <div className="invite">{b.tags.includes("加密貨幣") ? "推廣碼" : "邀請碼"} <b>{b.invite}</b> · 客服問題可找 TA 協助</div> : null}
                <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 4 }}><span className={`tier-pill ${b.tier}`}>{b.tier}</span>{b.tags.map((g) => <span key={g} className="pill">{g}</span>)}</div>
                <div style={{ marginTop: 4 }}><Stars r={b.rating} compact /></div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: 15 }}>{b.intro}</p>
            {b.region ? <p className="mut" style={{ margin: 0, fontSize: 13 }}><Icon name="shield" size={14} className="ic-in" />{b.region}</p> : null}
            {b.platforms ? <p className="mut" style={{ margin: 0, fontSize: 13 }}><Icon name="monitor" size={14} className="ic-in" />{b.platforms}</p> : null}
            <div className="checks">{b.checks.map(([ok, t]) => <span key={t} className="ck"><b style={{ color: ok ? "var(--pos)" : "var(--neg)" }}>{ok ? "✔" : "✘"}</b> {t}</span>)}</div>
            {b.perk ? (
              <Link href={`/brokers/${b.logo}`} className="perk-strip">
                <span className="perk-hero"><span className="dh-pct">{b.perk.big}<em>{b.perk.unit}</em></span></span>
                <span className="perk-txt"><b>TA 專屬優惠</b><small>{b.perk.sub}</small></span>
                <span aria-hidden="true" className="perk-go">看全部 →</span>
              </Link>
            ) : null}
            <div style={{ marginTop: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="btn sm pri" href={`/brokers/${b.logo}`}>看詳細</Link><a className={"btn sm " + (b.partner ? "perk-btn" : "light")} href={b.url} target="_blank" rel={b.partner ? "noopener sponsored" : "noopener noreferrer nofollow"}>{b.partner ? (b.tags.includes("下單軟體／輔助程式") ? "用 TA 專屬連結註冊 ↗" : "用 TA 專屬連結開戶 ↗") : "前往官網 ↗"}</a></div>
            {b.partner ? <span className="ref-note">💙 透過 TA 專屬連結，你的價格不變、還能享有專屬優惠；TA 也會獲得一點推廣回饋，用來支持網站持續免費更新</span> : null}
          </article>
        ))}
      </div>
      </section>
        );
      })}
    </>
  );
}
