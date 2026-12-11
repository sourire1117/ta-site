import Link from "next/link";

export const metadata = { title: "找不到這個頁面 · TA PropFirm 交易助教", robots: { index: false } };

// 中文 404：讓訪客能回首頁或整理區
export default function NotFound() {
  return (
    <main>
      <div className="hero"><div className="wrap" style={{ textAlign: "center" }}>
        <div className="eyebrow">404</div>
        <h1>找不到這個頁面</h1>
        <p>網址可能打錯了，或這個頁面已經搬家</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 18 }}>
          <Link className="btn pri" href="/firms">看 PropFirm 資助考試整理</Link>
          <Link className="btn light" href="/brokers">交易所與輔助工具</Link>
          <Link className="btn light" href="/">回首頁</Link>
        </div>
      </div></div>
    </main>
  );
}
