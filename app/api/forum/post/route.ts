import { NextResponse } from "next/server";
import { getMe, getPost } from "@/lib/forum";
import { avatarOf } from "@/lib/avatar";
import { supabaseServer } from "@/lib/supabase/server";

// 論壇區：點文章時在原頁面跳出框框，這裡回傳文章、留言、愛心
export async function GET(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "找不到文章" }, { status: 400 });
  const [p, me] = await Promise.all([getPost(id), getMe()]);
  if (!p) return NextResponse.json({ error: "找不到文章" }, { status: 404 });
  // 留言者的頭像：認證交易員用他設定的頭像，自己用自己的頭像，其他人顯示名字第一個字
  const ids = [...new Set(p.comments.map((c) => c.user_id))];
  const avatars: Record<string, string | null> = {};
  if (ids.length) {
    const { data } = await (await supabaseServer()).from("verified_traders").select("user_id, avatar_url").in("user_id", ids);
    for (const v of data ?? []) avatars[v.user_id as string] = (v.avatar_url as string) ?? null;
  }
  const myAvatar = me.user ? avatarOf(me.user) : null;
  if (me.user && myAvatar) avatars[me.user.id] = myAvatar;
  return NextResponse.json({ ...p, avatars, me: me.user ? { id: me.user.id, name: me.name, avatar: myAvatar } : null }, { headers: { "Cache-Control": "no-store" } });
}
