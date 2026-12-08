// 條款、政策頁共用版型
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <main>
      <div className="hero"><div className="wrap"><h1>{title}</h1><p>最後更新：{updated}</p></div></div>
      <div className="wrap band">
        <article className="card legal" style={{ maxWidth: 820, margin: "0 auto" }}>{children}</article>
      </div>
    </main>
  );
}
