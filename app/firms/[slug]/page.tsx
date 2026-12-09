import Link from "next/link";
import { notFound } from "next/navigation";
import { FIRMS } from "@/lib/firms";
import CopyCode from "@/components/CopyCode";

export function generateStaticParams() { return FIRMS.map((f) => ({ slug: f.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = FIRMS.find((x) => x.slug === slug);
  return { title: f ? `${f.name} ${f.plan} 規則 · TA 交易助教` : "找不到" };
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
              <span className="pill">{f.cat}</span><span className="pill">{f.plan}</span><span className="pill">排名 #{i + 1}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <CopyCode code={f.code} />
            <a className="btn light" href={f.url} target="_blank" rel="noopener noreferrer">前往官網 ↗</a>
          </div>
        </div>

        <div className="grid2" style={{ marginTop: 16 }}>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>✔️ 優點</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
              {pros.map(([t]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--pos)", fontWeight: 700 }}>✔</span>{t}</li>)}
            </ul>
          </div>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>❌ 要注意</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>
              {cons.map(([t]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--neg)", fontWeight: 700 }}>✘</span>{t}</li>)}
            </ul>
          </div>
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 17, marginBottom: 4 }}>最新考試規則</h2>
          <p className="mut" style={{ fontSize: 13, margin: "0 0 8px" }}>{f.plan} · 以 {f.size} 帳戶為例</p>
          <table>
            <tbody>
              {f.specs.map(([k, v]) => <tr key={k}><th style={{ width: "34%", fontSize: 14 }}>{k}</th><td>{v}</td></tr>)}
            </tbody>
          </table>
          {f.notes?.length ? <ul style={{ margin: "12px 0 0", paddingLeft: "1.2em", color: "var(--mut)", fontSize: 14 }}>{f.notes.map((n) => <li key={n}>{n}</li>)}</ul> : null}
        </div>

        <div className="note">2026 年 12 月查核整理。PropFirm 常調整規則與價格，購買前請以 <a href={f.url} target="_blank" rel="noopener noreferrer">{f.name} 官網</a> 最新公告為準。折扣碼含推廣分潤，詳見 <Link href="/affiliate">Affiliate Disclosure</Link>。</div>
      </div>
    </main>
  );
}
