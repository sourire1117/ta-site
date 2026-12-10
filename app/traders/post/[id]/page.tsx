import ContactLinks from "@/components/ContactLinks";
import Icon from "@/components/Icon";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMe, getPost, ago } from "@/lib/forum";
import CommentForm from "./CommentForm";
import { PostTools, CommentTools } from "./Tools";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getPost(Number(id) || 0);
  return { title: d ? `${d.post.title} · 出金論壇 · TA PropFirm 交易助教` : "出金論壇 · TA PropFirm 交易助教" };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [d, me] = await Promise.all([getPost(Number(id) || 0), getMe()]);
  if (!d) notFound();
  const { post, comments } = d;
  const mine = me.user?.id === post.user_id;
  const name = post.verified_traders?.display_name ?? "交易員";
  const t = post.verified_traders;
  const avatar = t?.avatar_url;
  const isIntro = post.kind === "intro";
  return (
    <main>
      <div className="hero">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <Link href="/traders" className="back-link">← 返回出金論壇</Link>
          {isIntro ? (
            <h1 className="intro-big">自我介紹</h1>
          ) : (
            <>
              <span className="pill" style={{ marginTop: 16, display: "inline-block" }}><Icon name="book" size={14} className="ic-in" />論壇區</span>
              <h1 style={{ marginTop: 10 }}>{post.title}</h1>
              {post.payout_feed ? <div style={{ margin: "4px 0 10px" }}><span className="payout-badge"><Icon name="cash" size={15} className="ic-in" />TA 認證出金 <b>${Math.round(Number(post.payout_feed.amount_usd)).toLocaleString("en-US")} USD</b> · {post.payout_feed.firm} · {post.payout_feed.payout_date}</span></div> : null}
              <div className="author" style={{ justifyContent: "center" }}>
                <span className="avatar">{avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} /> : name.slice(0, 1)}</span><b>{name}</b><span className="ok-pill">✔ TA 已認證</span>
                <span className="mut" style={{ fontSize: 13 }}>· {ago(post.created_at)}{post.updated_at > post.created_at ? "（已編輯）" : ""}</span>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="wrap band" style={{ maxWidth: 860 }}>
        {post.hidden ? <div className="note" style={{ marginTop: 0 }}>這篇文章被檢舉，目前只有你看得到，等站長確認後會恢復或下架</div> : null}
        {isIntro ? (
          <div className="profile">
            <section className="card profile-head">
              <span className="trader-ring" style={{ width: 112, height: 112 }}>
                {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" /> : <span className="trader-initial" style={{ fontSize: 40 }}>{name.slice(0, 1)}</span>}
                <span className="trader-check" aria-label="TA 已認證">✔</span>
              </span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="profile-name">{name} <span className="ok-pill">✔ TA 出金認證</span></div>
                <p className="profile-line">{post.title}</p>
                <div className="profile-contact"><ContactLinks contact={t?.contact} /></div>
              </div>
            </section>
            <div className="profile-grid">
              <section className="card profile-sec">
                <h2><Icon name="target" size={18} className="ic-in" />主要交易</h2>
                {t?.markets?.length ? <div className="ptags">{t.markets.map((m) => <span key={m} className="ptag mk">{m}</span>)}</div> : <p className="mut">尚未填寫</p>}
              </section>
              <section className="card profile-sec">
                <h2><Icon name="trophy" size={18} className="ic-in" />考試資助</h2>
                {t?.firms?.length ? <div className="ptags">{t.firms.map((m) => <span key={m} className="ptag fm">{m}</span>)}</div> : <p className="mut">尚未填寫</p>}
              </section>
            </div>
            <section className="card profile-sec">
              <h2><Icon name="pen" size={18} className="ic-in" />關於我</h2>
              {post.body.trim() && !post.body.startsWith("（這位交易員還沒有寫介紹內文）") ? <div className="post-body" style={{ padding: 0, border: 0, background: "none", boxShadow: "none" }}>{post.body.trim()}</div> : <p className="mut">這位交易員還沒有寫介紹內文</p>}
              <p className="mut" style={{ fontSize: 12, margin: "12px 0 0" }}>{ago(post.created_at)}發布{post.updated_at > post.created_at ? ` · ${ago(post.updated_at)}更新` : ""}</p>
            </section>
          </div>
        ) : (
          <>
            <article className="card post-body">{post.body}
              {post.media?.length ? <div className="post-media">{post.media.map((m) => m.type === "video" ? <video key={m.url} src={m.url} controls playsInline preload="metadata" /> : <a key={m.url} href={m.url} target="_blank" rel="noopener noreferrer"><img src={m.url} alt="" loading="lazy" /></a>)}</div> : null}
            </article>
            {t?.contact ? <div className="mut" style={{ fontSize: 14, display: "grid", gap: 8 }}>聯絡方式（本人提供）<ContactLinks contact={t.contact} /></div> : null}
          </>
        )}
        <PostTools id={post.id} mine={mine} loggedIn={!!me.user} />

        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 20, marginBottom: 12 }}><Icon name="chat" size={19} className="ic-in" />留言（{comments.filter((c) => !c.hidden).length}）</h2>
          <div className="comments">
            {comments.map((c) => (
              <div key={c.id} className="comment">
                <span className="avatar sm">{c.author_name.slice(0, 1)}</span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="meta"><b>{c.author_name}</b>{c.user_id === post.user_id ? <span className="ok-pill">作者</span> : null} · {ago(c.created_at)}{c.hidden ? " · 已被檢舉，只有你看得到" : ""}</div>
                  <CommentTools id={c.id} postId={post.id} body={c.body} mine={me.user?.id === c.user_id} loggedIn={!!me.user} />
                </div>
              </div>
            ))}
            {!comments.length ? <p className="mut">還沒有留言，來當第一個吧</p> : null}
          </div>
          {!me.user ? (
            <div className="card" style={{ marginTop: 12 }}><Link className="btn pri" href="/login">登入後留言</Link></div>
          ) : !mine && comments.some((c) => c.user_id === me.user!.id) ? (
            <p className="mut" style={{ marginTop: 12, fontSize: 14 }}>每篇文章每人限留言一則，你已經留過了，可以點自己留言下的「修改」</p>
          ) : (
            <CommentForm postId={post.id} name={me.name} />
          )}
        </section>
      </div>
    </main>
  );
}
