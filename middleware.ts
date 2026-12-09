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
  // 沒登入只能看 FAQ、倉位換算、示範帳本、登入頁與法律頁；其他（PropFirm 整理、交易所、出金論壇、帳戶）要先登入
  const p = req.nextUrl.pathname;
  const members = ["/account", "/brokers", "/traders"];
  const gated = members.some((m) => p === m || p.startsWith(m + "/")) || p.startsWith("/firms/"); // PropFirm 排名可看，詳細頁要登入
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
