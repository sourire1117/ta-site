import { NextResponse } from "next/server";
import { getMe, getPost } from "@/lib/forum";

// 論壇區：點文章時在原頁面跳出框框，這裡回傳文章、留言、愛心
export async function GET(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: "找不到文章" }, { status: 400 });
  const [p, me] = await Promise.all([getPost(id), getMe()]);
  if (!p) return NextResponse.json({ error: "找不到文章" }, { status: 404 });
  return NextResponse.json({ ...p, me: me.user ? { id: me.user.id, name: me.name } : null }, { headers: { "Cache-Control": "no-store" } });
}
