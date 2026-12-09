import Icon from "@/components/Icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BROKERS } from "@/lib/brokers";
import Stars from "@/components/Stars";

export function generateStaticParams() { return BROKERS.map((b) => ({ slug: b.logo })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BROKERS.find((x) => x.logo === slug);
  return { title: b ? `${b.name} 整理 · TA PropFirm 交易助教` : "找不到" };
}

export default async function BrokerDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BROKERS.find((x) => x.logo === slug);
  if (!b) notFound();
  const pros = b.checks.filter(([ok]) => ok), cons = b.checks.filter(([ok]) => !ok);
  const rows: [string, string][] = [["分類", b.tags.join("、")], ...(b.region ? [["監管／登記", b.region] as [string, string]] : []), ...(b.platforms ? [["可用平台", b.platforms] as [string, string]] : []), ["官網", b.url.replace(/^https?:\/\//, "")]];
  return (
    <main>
      <div className="wrap band" style={{ maxWidth: 920 }}>
        <div className="detail-top"><Link href="/brokers" className="back-link">← 返回交易所與輔助工具</Link></div>
        <div className="card" style={{ marginTop: 12, display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
          <div className="mono" style={{ width: 64, height: 64, display: "grid", placeItems: "center" }}><img src={`/brokers/${b.logo}.png`} alt={`${b.name} logo`} style={{ objectFit: "contain" }} /></div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontSize: 26 }}>{b.name}</h1>
            <p style={{ margin: "6px 0 0" }}>{b.intro}</p>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}><span className={`tier-pill ${b.tier}`}>{b.tier}</span><Stars r={b.rating} />{b.rating?.note ? <span className="mut" style={{ fontSize: 12, marginLeft: 8 }}>（{b.rating.note}）</span> : null}</div>
          </div>
          <a className="btn light" href={b.url} target="_blank" rel="noopener noreferrer nofollow">前往官網 ↗</a>
        </div>
        <div className="grid2" style={{ marginTop: 16 }}>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}><Icon name="check" size={18} className="ic-in" />優點</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>{pros.map(([, t]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--pos)", fontWeight: 700 }}>✔</span>{t}</li>)}</ul>
          </div>
          <div className="card">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}><Icon name="alert" size={18} className="ic-in" />要注意</h2>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8 }}>{cons.map(([, t]) => <li key={t} style={{ display: "flex", gap: 8 }}><span style={{ color: "var(--neg)", fontWeight: 700 }}>✘</span>{t}</li>)}</ul>
          </div>
        </div>
        <div className="card" style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: 17, marginBottom: 8 }}>基本資料</h2>
          <table><tbody>{rows.map(([k, v]) => <tr key={k}><th style={{ width: "34%", fontSize: 14 }}>{k}</th><td>{v}</td></tr>)}</tbody></table>
        </div>
        <div className="note">2026 年 12 月整理，監管、價格與功能會變動，開戶前請以官網與監管機關查詢結果為準。海外業者多數不是台灣金管會核准或登記的業者，請自行評估風險。本頁不構成投資建議。</div>
      </div>
    </main>
  );
}
