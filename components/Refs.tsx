import Icon from "@/components/Icon";
// 頁面最下方的參考資料（評分與規則來源），每週一更新
export type Ref = { label: string; href: string; note?: string };

export default function Refs({ items, updated, extra }: { items: Ref[]; updated: string; extra?: string }) {
  return (
    <section className="refs" aria-labelledby="refs-title">
      <h2 id="refs-title"><Icon name="library" size={18} className="ic-in" />參考資料</h2>
      <ol>
        {items.map((r) => (
          <li key={r.href + r.label}>
            {r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer nofollow">{r.label}</a> : <span style={{ color: "var(--ink)" }}>{r.label}</span>}{r.note ? <span className="mut">　{r.note}</span> : null}
          </li>
        ))}
      </ol>
      {extra ? <p className="mut" style={{ margin: "8px 0 0", fontSize: 12 }}>{extra}</p> : null}
      <p className="mut" style={{ margin: "8px 0 0", fontSize: 12 }}>規則與評分每週一自動查證，有變動經站長確認後才會更新；這頁最後查證日：{updated}。帳本的匯率另有自己的更新日期。規則、價格與評分以各家官方網站最新公告為準；TA 的 OP～T4 分級為綜合評價加上華語圈口碑的主觀判斷</p>
    </section>
  );
}
