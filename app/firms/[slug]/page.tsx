import Link from "next/link";
import { notFound } from "next/navigation";
import { FIRMS, FIRMS_UPDATED } from "@/lib/firms";
import CopyCode from "@/components/CopyCode";
import Stars from "@/components/Stars";

export function generateStaticParams() { return FIRMS.map((f) => ({ slug: f.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = FIRMS.find((x) => x.slug === slug);
  return { title: f ? `${f.name} 考試規則與帳戶規模 · TA 交易助教` : "找不到" };
}

export default async function FirmDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ranked = [...FIRMS].sort((a, b) => b.uses - a.uses);
  const i = ranked.findIndex((x) => x.slug === slug);
  const f = ranked[i];
  if (!f) notFound();
  const pros = f.checks.filter(([, ok]) => ok), cons = f.checks.filter(([, ok]) => !ok);
  return (
    <main>
      <div className="wrap band" style={{ maxWidth: 920 }}>
        <Link href="/firms" className="mut" style={{ fontSize: 14, textDecoration: "none" }}>← 回 PropFirm 資助考試整理</Link>
        <div className="card" style={{ marginTop: 12, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div className="mono" style={{ width: 64, height: 64 }}><img src={`/logos/${f.logo}.png`} alt={`${f.name} logo`} /></div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontSize: 26 }}>{f.name}</h1>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
              <span className="pill">{f.cat}</span><span className="pill">{f.plan}</span><span className={`tier-pill ${f.tier}`}>{f.tier}</span>
            </div>
            <div style={{ marginTop: 6 }}><Stars r={f.rating} />{f.rating.note ? <span className="mut" style={{ fontSize: 12, marginLeft: 8 }}>（{f.rating.note}）</span> : null}</div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <CopyCode code={f.code} />
            <a className="btn light" href={f.url} target="_blank" rel="noopener noreferrer">前往官網 ↗</a>
          </div>
        </div>

        <div className="grid2" style={{ marginTop: 16 }}>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>✔️ 優點</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
              {pros.map(([t, , d]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--pos)", fontWeight: 700 }}>✔</span><div><b style={{ fontWeight: 600 }}>{t}</b>{d ? <div className="mut" style={{ fontSize: 14, marginTop: 2 }}>{d}</div> : null}</div></li>)}
            </ul>
          </div>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>❌ 要注意</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 12 }}>
              {cons.map(([t, , d]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--neg)", fontWeight: 700 }}>✘</span><div><b style={{ fontWeight: 600 }}>{t}</b>{d ? <div className="mut" style={{ fontSize: 14, marginTop: 2 }}>{d}</div> : null}</div></li>)}
            </ul>
          </div>
        </div>

        <h2 style={{ fontSize: 20, margin: "26px 0 8px" }}>考試方案與帳戶規模</h2>
        <nav aria-label="方案" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
          {f.programs.map((p, k) => <a key={p.name} href={`#p${k}`} className="btn sm">{p.name}</a>)}
        </nav>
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
            ) : null}
            <h4 style={{ fontSize: 15, margin: "16px 0 4px" }}>📋 考試與交易規則</h4>
            <table>
              <tbody>{p.rules.map(([key, v]) => <tr key={key}><th style={{ width: "32%", fontSize: 14 }}>{key}</th><td>{v}</td></tr>)}</tbody>
            </table>
            {p.payout?.length ? (
              <>
                <h4 style={{ fontSize: 15, margin: "16px 0 4px" }}>💰 出金規則</h4>
                <table><tbody>{p.payout.map(([key, v]) => <tr key={key}><th style={{ width: "32%", fontSize: 14 }}>{key}</th><td>{v}</td></tr>)}</tbody></table>
              </>
            ) : null}
            {p.notes?.length ? <ul style={{ margin: "10px 0 0", paddingLeft: "1.2em", color: "var(--mut)", fontSize: 14 }}>{p.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}
          </section>
        ))}

        <div className="note">資料最後查證：{FIRMS_UPDATED}（每週自動查證）。價格為官網定價、不含折扣，「—」代表尚未查到。PropFirm 常調整規則與價格，購買前請以 <a href={f.url} target="_blank" rel="noopener noreferrer">{f.name} 官網</a> 最新公告為準。TA 不收取折扣碼佣金，詳見 <Link href="/affiliate">折扣碼說明</Link>。</div>
      </div>
    </main>
  );
}
