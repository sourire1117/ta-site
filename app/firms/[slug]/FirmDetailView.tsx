import DealBadge from "@/components/DealBadge";
import Icon from "@/components/Icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FIRMS, FIRMS_UPDATED } from "@/lib/firms";
import CopyCode from "@/components/CopyCode";
import Stars from "@/components/Stars";
import FirmLogo from "@/components/FirmLogo";
import Refs from "@/components/Refs";

// 詳細內容：獨立頁面和「在原頁跳出」的視窗共用
export default async function FirmDetailView({ slug, modal = false }: { slug: string; modal?: boolean }) {
  const Outer = modal ? "div" : "main";
  const ranked = [...FIRMS].sort((a, b) => b.uses - a.uses);
  const i = ranked.findIndex((x) => x.slug === slug);
  const f = ranked[i];
  if (!f) notFound();
  const pros = f.checks.filter(([, ok]) => ok), cons = f.checks.filter(([, ok]) => !ok);
  return (
    <Outer className={modal ? "dm-body" : undefined}>
      <div className="wrap band" style={{ maxWidth: 920 }}>
        {modal ? null : <div className="detail-top"><Link href="/firms" className="back-link">← 返回 PropFirm 資助考試整理</Link></div>}
        <div className="card" style={{ marginTop: 12, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <FirmLogo firm={f} size={64} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontSize: 26 }}>{f.name}{f.partner ? <span className="partner-tag">TA 合作</span> : null}</h1>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
              <span className="pill">{f.cat}</span><span className="pill">{f.plan}</span><span className={`tier-pill ${f.tier}`}>{f.tier}</span>
            </div>
            {f.tierNote ? <div className="tier-note">ⓘ {f.tierNote}</div> : null}
            <div style={{ marginTop: 6 }}><Stars r={f.rating} />{f.rating.note ? <span className="mut" style={{ fontSize: 12, marginLeft: 8 }}>（{f.rating.note}）</span> : null}</div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {f.code && f.deal ? <DealBadge code={f.code} deal={f.deal} size="lg" /> : <CopyCode code={f.code} />}
            {f.partner ? <span className="ref-note">💙 用 TA 的專屬連結或折扣碼，你的價格不會變高、還多一份折扣；TA 也會獲得一點推廣回饋，讓這個網站能持續免費更新</span> : null}
            <a className="btn light" href={f.url} target="_blank" rel={f.code ? "noopener sponsored" : "noopener noreferrer"}>{f.official === false ? "查看更多資料 ↗" : "前往官網 ↗"}</a>
          </div>
        </div>

        {f.pfm ? (
          <div className="card" style={{ marginTop: 16 }}>
            <h2 style={{ fontSize: 17, marginBottom: 10 }}><Icon name="info" size={18} className="ic-in" />基本資料</h2>
            <table><tbody>
              <tr><th style={{ width: "32%", fontSize: 14 }}>公司所在地</th><td>{f.pfm.country}</td></tr>
              <tr><th style={{ fontSize: 14 }}>營運年數</th><td>{f.pfm.years ? `${f.pfm.years} 年` : "未滿 1 年（新公司）"}</td></tr>
              <tr><th style={{ fontSize: 14 }}>最高資金上限</th><td><span className="num">{f.pfm.alloc}</span><span className="mut" style={{ fontSize: 12, marginLeft: 8 }}>同時持有多個帳戶的合計上限（單一帳戶規模見下方方案表），資料來源 PropFirmMatch</span></td></tr>
              {f.code ? <tr><th style={{ fontSize: 14 }}>TA 折扣碼</th><td><b className="num">{f.code}</b>{f.deal ? <span className="deal-tag" style={{ marginLeft: 8 }}>{f.deal}</span> : <span className="mut" style={{ marginLeft: 8, fontSize: 13 }}>減免力度確認中，以結帳頁為準</span>}</td></tr> : null}
              <tr><th style={{ fontSize: 14 }}>台灣交易員</th><td>✔ 可以報名（官方未將台灣列入限制國家）</td></tr>
            </tbody></table>
          </div>
        ) : null}
        {f.lite ? null : (<>
        <div className="grid2" style={{ marginTop: 16 }}>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}><Icon name="check" size={18} className="ic-in" />優點</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
              {pros.map(([t, , d]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--pos)", fontWeight: 700 }}>✔</span><div><b style={{ fontWeight: 600 }}>{t}</b>{d ? <div className="mut" style={{ fontSize: 14, marginTop: 2 }}>{d}</div> : null}</div></li>)}
            </ul>
          </div>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}><Icon name="alert" size={18} className="ic-in" />要注意</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
              {cons.map(([t, , d]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--neg)", fontWeight: 700 }}>✘</span><div><b style={{ fontWeight: 600 }}>{t}</b>{d ? <div className="mut" style={{ fontSize: 14, marginTop: 2 }}>{d}</div> : null}</div></li>)}
            </ul>
          </div>
        </div>

        <h2 style={{ fontSize: 20, margin: "26px 0 8px" }}>考試方案與帳戶規模</h2>
        <nav aria-label="方案" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
          {f.programs.map((p, k) => <a key={p.name} href={`#p${k}`} className="btn sm">{p.name}</a>)}
        </nav>
        {!f.programs.length ? <div className="card mut" style={{ marginTop: 12 }}>目前查不到這家的考試方案與價格，報名前請直接看官網</div> : null}
        {f.programs.map((p, k) => (
          <section key={p.name} id={`p${k}`} className="card" style={{ marginTop: 12, scrollMarginTop: 90 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap" }}>
              <h3 style={{ fontSize: 18 }}>{p.name}</h3><span className="pill">{p.type}</span>
            </div>
            {p.sizes.length ? (
              <div className="scroll" style={{ marginTop: 10 }}>
                <table>
                  <thead><tr>{p.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
                  <tbody>{p.sizes.map((r) => <tr key={r[0]}>{r.map((v, j) => <td key={j} className={j ? "num" : undefined} style={j ? undefined : { fontWeight: 600 }}>{v}</td>)}</tr>)}</tbody>
                </table>
              </div>
            ) : <p className="unverified">這個方案的帳戶規模與價格 TA 還在查證，請先以官網為準</p>}
            <h4 style={{ fontSize: 15, margin: "16px 0 4px" }}><Icon name="list" size={16} className="ic-in" />考試與交易規則</h4>
            <table>
              <tbody>{p.rules.map(([key, v]) => <tr key={key}><th style={{ width: "32%", fontSize: 14 }}>{key}</th><td>{v}</td></tr>)}</tbody>
            </table>
            {p.payout?.length ? (
              <>
                <h4 style={{ fontSize: 15, margin: "16px 0 4px" }}><Icon name="coins" size={16} className="ic-in" />出金規則</h4>
                <table><tbody>{p.payout.map(([key, v]) => <tr key={key}><th style={{ width: "32%", fontSize: 14 }}>{key}</th><td>{v}</td></tr>)}</tbody></table>
              </>
            ) : null}
            {p.notes?.length ? <ul style={{ margin: "10px 0 0", paddingLeft: "1.2em", color: "var(--mut)", fontSize: 14 }}>{p.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}
          </section>
        ))}
        </>)}

        <Refs updated={FIRMS_UPDATED} items={[
          ...(f.official !== false ? [{ label: `${f.name} 官方網站`, href: f.site ?? f.url, note: "考試規則、帳戶規模、價格與限制國家" }] : []),
          ...(f.pfm ? [{ label: "PropFirmMatch", href: f.pfm.url, note: "認證交易員評論與規則整理" }] : []),
          ...(f.rating.source === "Trustpilot" ? [{ label: "Trustpilot", href: f.rating.url, note: "使用者評價" }] : []),
          ...(f.rating.source === "PropFirmMatch" && f.pfm?.url !== f.rating.url.replace(/\/reviews$/, "") ? [{ label: "PropFirmMatch 評論", href: f.rating.url }] : []),
        ]} />
        <div className="note">價格為官網定價、不含折扣，「—」代表尚未查到。PropFirm 常調整規則與價格，購買前請以官網最新公告為準。折扣碼與合作說明請見 <Link href="/affiliate">折扣碼說明</Link></div>
      </div>
    </Outer>
  );
}
