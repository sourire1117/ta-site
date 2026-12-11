import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// 每次請求都更新登入狀態；會員專區沒登入會被導到登入頁
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data } = await supabase.auth.getUser();
  // 論壇開放訪客瀏覽（與隱私權政策一致）；發文、留言、按讚、帳戶與管理員才要登入
  const p = req.nextUrl.pathname;
  const members = ["/account", "/traders/new", "/admin"];
  const gated = members.some((m) => p === m || p.startsWith(m + "/"));
  if (!data.user && gated) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(p)}`;
    return NextResponse.redirect(url);
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|logos|favicon.ico).*)"],
};
