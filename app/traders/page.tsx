import { TWD_RATE } from "@/lib/constants";
import Link from "next/link";
import Icon from "@/components/Icon";
import Carousel from "@/components/Carousel";
import { latestPayouts } from "@/lib/payouts";
import { getMe, listPosts, ago, type Post } from "@/lib/forum";

export const metadata = { title: "出金論壇 · TA PropFirm 交易助教" };

// 置頂：認證流程（前後時間接起來）
const STEPS: [string, string, string, string][] = [
  ["upload", "準備證明", "隨時送出", "聯絡方式、出金截圖、出金通知信，個資可以打碼。"],
  ["review", "TA 人工審核", "最慢 12 小時", "確認本人與金額，資料不齊會通知你補件。"],
  ["verified", "認證後公開", "審核通過立即", "出金上榜，名字旁加上「TA 已認證」。"],
  ["pen", "留下你的足跡", "認證後隨時", "寫自我介紹和出金故事，大家都能留言。"],
];

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const excerpt = (s: string, n = 90) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);
const cc = (p: Post) => p.forum_comments?.[0]?.count ?? 0;

export default async function Traders() {
  // 通知、跑馬燈的出金通知都來自這裡：只有 TA 認證過的出金
  const [payouts, intros, posts, me] = await Promise.all([latestPayouts(60), listPosts("intro", 60), listPosts("post", 40), getMe()]);
  const total = payouts.reduce((s, p) => s + p.amount_usd, 0);
  const introOf = new Map(intros.map((p) => [p.user_id, p.id]));
  const sumOf = new Map<string, { n: number; usd: number }>();
  for (const p of payouts) if (p.user_id) { const o = sumOf.get(p.user_id) ?? { n: 0, usd: 0 }; sumOf.set(p.user_id, { n: o.n + 1, usd: o.usd + p.amount_usd }); }
  const myIntro = me.user ? introOf.get(me.user.id) : undefined;
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>出金論壇</h1>
          <p>出金高手留下的足跡：每位都經過 TA 人工認證，新手可以認識他們、看出金故事、留言請教。</p>
        </div>
      </div>
      <div className="wrap band">
        {/* 置頂：認證流程 */}
        <section className="card pinned" aria-labelledby="pin-title">
          <div className="pin-head">
            <div>
              <span className="pin-tag"><Icon name="pin" size={13} />置頂</span>
              <h2 id="pin-title" style={{ fontSize: 22, marginTop: 6 }}>成為 TA 認證交易員</h2>
              <p className="mut" style={{ margin: "6px 0 0" }}>有 PropFirm 出金紀錄，想讓更多人看見你？從送出到公開，資料齊全<b style={{ color: "var(--ink)" }}>最慢 12 小時</b>完成。</p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {me.trader ? (
                <>
                  {myIntro ? <Link className="btn light" href={`/traders/post/${myIntro}`}>我的自我介紹</Link> : <Link className="btn pri" href="/traders/new?kind=intro">寫自我介紹</Link>}
                  <Link className={myIntro ? "btn pri" : "btn light"} href="/traders/new">寫出金故事</Link>
                </>
              ) : (
                <a className="btn pri" href="/help?type=trader">申請認證</a>
              )}
            </div>
          </div>
          <ol className="flow">
            {STEPS.map(([icon, t, when, d], i) => (
              <li key={t} className="flow-step">
                <div className="flow-dot"><Icon name={icon} size={20} /></div>
                <div className="flow-when">{when}</div>
                <h3><span className="num">{i + 1}</span> {t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* 已認證出金 */}
        <section id="payouts" style={{ margin: "32px 0", scrollMarginTop: 140 }}>
          <div className="sec-head">
            <h2><Icon name="cash" size={22} className="h-ic" />已認證出金<span className="h-en">Payout</span></h2>
            {payouts.length ? <span className="mut" style={{ fontSize: 14 }}>共 {payouts.length} 筆 · 合計 <b className="num pos">{usd(total)} USD</b></span> : null}
          </div>
          {payouts.length ? (
            <Carousel label="已認證出金">
              {payouts.map((p) => {
                const intro = p.user_id ? introOf.get(p.user_id) : undefined;
                return (
                  <article key={p.id} id={`p-${p.id}`} className="card payout-card" style={{ scrollMarginTop: 140 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                      <b style={{ fontSize: 16 }}>{p.trader}</b>
                      <span className="ok-pill">✔ TA 已認證</span>
                    </div>
                    <div className="num pos" style={{ fontSize: 26, fontWeight: 700, margin: "8px 0 2px" }}>{usd(p.amount_usd)} <small style={{ fontSize: 13 }}>USD</small></div>
                    <div className="mut" style={{ fontSize: 13 }}>≈ NT${Math.round(p.amount_usd * TWD_RATE).toLocaleString("en-US")}</div>
                    <div className="mut meta-ic" style={{ fontSize: 13, marginTop: 8 }}><Icon name="building" size={14} />{p.firm}<Icon name="calendar" size={14} />{p.payout_date}</div>
                    {intro ? <Link href={`/traders/post/${intro}`} style={{ display: "inline-block", marginTop: 8, fontSize: 13 }}>看 {p.trader} 的自我介紹 →</Link> : null}
                  </article>
                );
              })}
            </Carousel>
          ) : (
            <div className="card mut">還沒有認證過的出金。通過 TA 審核的出金會出現在這裡，同時通知通知與跑馬燈。</div>
          )}
        </section>

        {/* 認證交易員自我介紹 */}
        <section style={{ marginBottom: 32 }}>
          <div className="sec-head"><h2><Icon name="award" size={22} className="h-ic" />出金高手</h2><span className="mut" style={{ fontSize: 14 }}>點頭像看自我介紹、聯絡方式，留言請教</span></div>
          {intros.length ? (
            <div className="trader-grid">
              {intros.map((p) => {
                const n = p.verified_traders?.display_name ?? "交易員";
                const a = p.verified_traders?.avatar_url;
                return (
                  <Link key={p.id} href={`/traders/post/${p.id}`} className="trader-item" title={p.title}>
                    <span className="trader-ring">
                      {a ? <img src={a} alt="" referrerPolicy="no-referrer" /> : <span className="trader-initial">{n.slice(0, 1)}</span>}
                      <span className="trader-check" aria-label="TA 已認證">✔</span>
                    </span>
                    <b className="trader-name">{n}</b>
                    {sumOf.get(p.user_id) ? <span className="num pos" style={{ fontSize: 13, fontWeight: 700 }}>出金 {usd(sumOf.get(p.user_id)!.usd)} · {sumOf.get(p.user_id)!.n} 次</span> : null}
                    <span className="trader-title">{p.title}</span>
                    {p.verified_traders?.markets?.length ? <span className="trader-tags">{p.verified_traders.markets.slice(0, 3).join(" · ")}</span> : null}
                    <span className="meta" style={{ justifyContent: "center" }}><Icon name="chat" size={13} className="ic-in" />{cc(p)}</span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="card mut">還沒有交易員寫自我介紹。通過認證後，你就可以成為第一個！</div>
          )}
        </section>

        {/* 最新文章 */}
        <section>
          <div className="sec-head"><h2><Icon name="book" size={22} className="h-ic" />出金故事</h2>{me.trader ? <Link className="btn sm pri" href="/traders/new">寫出金故事</Link> : null}</div>
          {posts.length ? (
            <div className="post-list">
              {posts.map((p) => (
                <Link key={p.id} href={`/traders/post/${p.id}`} className="card post-row">
                  <span className="avatar">{(p.verified_traders?.display_name ?? "?").slice(0, 1)}</span>
                  <div style={{ minWidth: 0 }}>
                    <h3>{p.title}</h3>
                    {p.payout_feed ? <span className="payout-badge sm"><Icon name="cash" size={13} /> {usd(Number(p.payout_feed.amount_usd))} · {p.payout_feed.firm}</span> : null}
                    <p>{excerpt(p.body, 120)}</p>
                    <div className="meta"><b>{p.verified_traders?.display_name}</b> <span className="ok-pill">✔</span> · {ago(p.created_at)} · <Icon name="chat" size={13} className="ic-in" />{cc(p)}</div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card mut">還沒有出金故事。每一筆 TA 認證出金，都可以寫一篇過關與出金的經驗。</div>
          )}
        </section>

        <div className="note">自我介紹限 TA 認證交易員；出金故事一筆認證出金可寫一篇。所有登入會員都可以留言（每篇每人一則）。每篇文章與留言都有「檢舉」按鈕，被檢舉的內容會先隱藏，等站長看過再決定。禁止喊單、帶單與不實績效。交易員的聯絡方式由本人提供，課程、合作、付款都是你和交易員之間的事，TA 不參與也不保證任何獲利；過去績效不代表未來，發現造假會立即下架。</div>
      </div>
    </main>
  );
}
