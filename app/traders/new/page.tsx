import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe, getPost } from "@/lib/forum";
import { supabaseServer } from "@/lib/supabase/server";
import PostForm from "./PostForm";

export const metadata = { title: "發表文章 · 出金論壇 · TA 交易助教" };

export default async function NewPost({ searchParams }: { searchParams: Promise<{ kind?: string; edit?: string }> }) {
  const sp = await searchParams;
  const me = await getMe();
  if (!me.user) redirect("/login?next=/traders/new");
  const editId = Number(sp.edit) || 0;
  const edit = editId ? await getPost(editId) : null;
  if (edit && edit.post.user_id !== me.user.id) redirect(`/traders/post/${editId}`);
  let hasIntro = false;
  if (me.trader) {
    const supabase = await supabaseServer();
    const { data } = await supabase.from("forum_posts").select("id").eq("user_id", me.user.id).eq("kind", "intro").maybeSingle();
    hasIntro = !!data;
  }
  return (
    <main>
      <div className="hero"><div className="wrap"><h1>{edit ? "修改文章" : "發表文章"}</h1><p>分享你的出金故事、考試心得與規則經驗。</p></div></div>
      <div className="wrap band" style={{ maxWidth: 820 }}>
        {!me.trader ? (
          <div className="card">
            <h2 style={{ fontSize: 20 }}>只有 TA 認證交易員可以發文</h2>
            <p className="mut">送出出金證明，資料齊全最慢 12 小時內完成認證。認證前你仍然可以在每篇文章下面留言。</p>
            <div style={{ display: "flex", gap: 8 }}><a className="btn pri" href="/help?type=trader">申請認證</a><Link className="btn light" href="/traders">回出金論壇</Link></div>
          </div>
        ) : (
          <PostForm
            name={me.trader.display_name}
            hasIntro={hasIntro && !(edit?.post.kind === "intro")}
            initial={edit ? { id: edit.post.id, kind: edit.post.kind, title: edit.post.title, body: edit.post.body } : { kind: sp.kind === "intro" && !hasIntro ? "intro" : hasIntro ? "post" : "intro", title: "", body: "" }}
          />
        )}
      </div>
    </main>
  );
}
