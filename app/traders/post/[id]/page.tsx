import Link from "next/link";
import { notFound } from "next/navigation";
import { getMe, getPost, ago } from "@/lib/forum";
import CommentForm from "./CommentForm";
import { PostTools, CommentTools } from "./Tools";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const d = await getPost(Number(id) || 0);
  return { title: d ? `${d.post.title} · 出金論壇 · TA 交易助教` : "出金論壇 · TA 交易助教" };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [d, me] = await Promise.all([getPost(Number(id) || 0), getMe()]);
  if (!d) notFound();
  const { post, comments } = d;
  const mine = me.user?.id === post.user_id;
  const name = post.verified_traders?.display_name ?? "交易員";
  return (
    <main>
      <div className="hero">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <p style={{ margin: 0 }}><Link href="/traders">← 出金論壇</Link></p>
          <span className={post.kind === "intro" ? "pin-tag" : "pill"} style={{ marginTop: 12, display: "inline-block" }}>{post.kind === "intro" ? "🏅 自我介紹" : "📝 文章"}</span>
          <h1 style={{ marginTop: 10 }}>{post.title}</h1>
          <div className="author" style={{ justifyContent: "center" }}>
            <span className="avatar">{name.slice(0, 1)}</span><b>{name}</b><span className="ok-pill">✔ TA 已認證</span>
            <span className="mut" style={{ fontSize: 13 }}>· {ago(post.created_at)}{post.updated_at > post.created_at ? "（已編輯）" : ""}</span>
          </div>
        </div>
      </div>
      <div className="wrap band" style={{ maxWidth: 860 }}>
        {post.hidden ? <div className="note" style={{ marginTop: 0 }}>這篇文章被檢舉，目前只有你看得到，等站長確認後會恢復或下架。</div> : null}
        <article className="card post-body">{post.body}</article>
        {post.verified_traders?.contact ? <p className="mut" style={{ fontSize: 14 }}>📮 聯絡方式（本人提供）：{post.verified_traders.contact}</p> : null}
        <PostTools id={post.id} mine={mine} loggedIn={!!me.user} />

        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 20, marginBottom: 12 }}>💬 留言（{comments.filter((c) => !c.hidden).length}）</h2>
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
            {!comments.length ? <p className="mut">還沒有留言，來當第一個吧。</p> : null}
          </div>
          {!me.user ? (
            <div className="card" style={{ marginTop: 12 }}><Link className="btn pri" href="/login">登入後留言</Link></div>
          ) : !me.phoneOk ? (
            <div className="card" style={{ marginTop: 12, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
              <span className="mut">📱 為了防止洗版，完成手機認證後才能留言。</span>
              <Link className="btn pri sm" href="/account#phone">前往手機認證</Link>
            </div>
          ) : !mine && comments.some((c) => c.user_id === me.user!.id) ? (
            <p className="mut" style={{ marginTop: 12, fontSize: 14 }}>每篇文章每人限留言一則，你已經留過了，可以點自己留言下的「修改」。</p>
          ) : (
            <CommentForm postId={post.id} name={me.name} />
          )}
        </section>
      </div>
    </main>
  );
}
