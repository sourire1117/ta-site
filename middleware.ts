import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// ── 防濫用：同一個 IP 短時間內送太多請求就先擋下（每台伺服器各自計算，搭配資料庫端的限制一起用）
const HITS = new Map<string, number[]>();
const RULES: [RegExp, number, number][] = [
  // [路徑, 時間窗（毫秒）, 次數上限]
  [/^\/api\/extract/, 60_000, 8],        // AI 辨識：每分鐘 8 次（另外還有每天上限）
  [/^\/api\//, 60_000, 60],               // 其他 API：每分鐘 60 次
  [/./, 60_000, 40],                       // 表單送出（server action）：每分鐘 40 次
];
function limited(req: NextRequest) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return false;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const p = req.nextUrl.pathname;
  const rule = RULES.find(([re]) => re.test(p))!;
  const key = `${ip}|${rule[0].source}`;
  const now = Date.now();
  const list = (HITS.get(key) ?? []).filter((t) => now - t < rule[1]);
  list.push(now);
  HITS.set(key, list);
  if (HITS.size > 5000) for (const [k, v] of HITS) if (!v.length || now - v[v.length - 1] > 120_000) HITS.delete(k); // 定期清掉舊紀錄
  return list.length > rule[2];
}

// 每次請求都更新登入狀態；會員專區沒登入會被導到登入頁
export async function middleware(req: NextRequest) {
  if (limited(req)) {
    return new NextResponse(JSON.stringify({ error: "操作太頻繁了，請稍等一分鐘再試" }), { status: 429, headers: { "Content-Type": "application/json; charset=utf-8", "Retry-After": "60" } });
  }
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
  matcher: ["/((?!_next/static|_next/image|logos|brokers/.*\\.png|brand|favicon.ico|robots.txt|sitemap.xml).*)"],
};
