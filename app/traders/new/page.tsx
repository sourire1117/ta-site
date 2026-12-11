import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe, getPost, myPayouts, MARKETS } from "@/lib/forum";
import { FIRMS } from "@/lib/firms";
import { supabaseServer } from "@/lib/supabase/server";
import PostForm from "./PostForm";
import { avatarOf } from "@/lib/avatar";
import IntroForm from "./IntroForm";

export const metadata = pageMeta("/traders/new", "發表文章", "在出金論壇發表文章", { noindex: true });

export default async function NewPost({ searchParams }: { searchParams: Promise<{ kind?: string; edit?: string }> }) {
  const sp = await searchParams;
  const me = await getMe();
  if (!me.user) redirect("/login");
  const editId = Number(sp.edit) || 0;
  const edit = editId ? await getPost(editId) : null;
  if (edit && edit.post.user_id !== me.user.id) redirect(`/traders/post/${editId}`);
  let introId: number | null = null;
  if (me.trader) {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("forum_posts").select("id").eq("user_id", me.user.id).eq("kind", "intro").maybeSingle();
    introId = (data?.id as number) ?? null;
  }
  // 自我介紹：寫過就直接編輯那一篇
  const introMode = edit ? edit.post.kind === "intro" : sp.kind === "intro" || !introId;
  const introPost = introMode && !edit && introId ? (await getPost(introId))?.post ?? null : edit?.post ?? null;
  const payouts = me.trader && !edit && !introMode ? await myPayouts(me.user.id) : [];
  const avatar = avatarOf(me.user);
  const customAvatar = !!me.user.user_metadata?.custom_avatar;
  const title = introMode ? (introPost ? "編輯自我介紹" : "寫自我介紹") : edit ? "修改文章" : "發表文章";

  return (
    <main>
      <div className="hero">
        <div className="wrap" style={{ maxWidth: 860 }}>
          <Link href="/traders" className="back-link">← 返回出金論壇</Link>
          <h1 style={{ marginTop: 14 }}>{title}</h1>
          <p>{introMode ? "名字、聯絡方式、主要交易、考試資助與介紹分開填寫，讓大家一眼認識你" : "每一筆 TA 認證出金，可以在論壇區寫一篇：怎麼過關、遇到什麼規則、多久到帳"}</p>
        </div>
      </div>
      <div className="wrap band" style={{ maxWidth: 860 }}>
        {!me.trader ? (
          <div className="card">
            <h2 style={{ fontSize: 20 }}>只有 TA 認證交易員可以發文</h2>
            <p className="mut">送出出金證明，資料齊全最慢 12 小時內完成認證。認證前你仍然可以在每篇文章下面留言</p>
            <div style={{ display: "flex", gap: 8 }}><a className="btn pri" href="/help?type=trader">申請認證</a><Link className="btn light" href="/traders">回出金論壇</Link></div>
          </div>
        ) : introMode ? (
          <IntroForm
            markets={MARKETS}
            firms={FIRMS.map((f) => f.name)}
            init={{
              id: introPost?.id, name: me.trader.display_name, contact: me.trader.contact ?? "",
              markets: me.trader.markets ?? [], firms: me.trader.firms ?? [],
              title: introPost?.title ?? "", body: introPost?.body ?? "", avatar, customAvatar,
            }}
          />
        ) : (
          <PostForm
            payouts={payouts}
            name={me.trader.display_name}
            hasIntro={true}
            initial={edit ? { id: edit.post.id, kind: edit.post.kind, title: edit.post.title, summary: edit.post.summary ?? "", body: edit.post.body, media: (edit.post.media ?? []).map((m) => ({ ...m, path: m.url })) } : { kind: "post", title: "", body: "" }}
          />
        )}
      </div>
    </main>
  );
}
