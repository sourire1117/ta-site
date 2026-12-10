import { NextResponse } from "next/server";
import { getMe, getPost, MARKETS } from "@/lib/forum";
import { FIRMS } from "@/lib/firms";
import { avatarOf } from "@/lib/avatar";
import { supabaseServer } from "@/lib/supabase/server";

// 設定面板裡的「編輯自我介紹」：回傳目前的自我介紹內容
export async function GET() {
  const me = await getMe();
  if (!me.user) return NextResponse.json({ error: "請先登入" }, { status: 401 });
  if (!me.trader) return NextResponse.json({ error: "只有 TA 認證交易員可以寫自我介紹" }, { status: 403 });
  const supabase = await supabaseServer();
  const { data } = await supabase.from("forum_posts").select("id").eq("user_id", me.user.id).eq("kind", "intro").maybeSingle();
  const post = data?.id ? (await getPost(data.id as number))?.post ?? null : null;
  return NextResponse.json({
    markets: MARKETS, firms: FIRMS.map((f) => f.name),
    init: {
      id: post?.id, name: me.trader.display_name, contact: me.trader.contact ?? "",
      markets: me.trader.markets ?? [], firms: me.trader.firms ?? [],
      title: post?.title ?? "", body: post?.body?.startsWith("（這位交易員還沒有寫介紹內文）") ? "" : post?.body ?? "",
      avatar: avatarOf(me.user), customAvatar: !!me.user.user_metadata?.custom_avatar,
    },
  }, { headers: { "Cache-Control": "no-store" } });
}
