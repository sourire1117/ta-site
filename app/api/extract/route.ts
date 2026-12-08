import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { CATEGORIES, TYPES } from "@/lib/constants";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = "claude-haiku-5-5"; // 最便宜的模型，讀發票夠用
const OK_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"] as const;

const PROMPT = `你會看到 PropFirm 交易公司（考試公司）或券商的發票、收據、出金證明或帳戶報表。請把每一筆金額整理成 JSON。

只輸出 JSON，格式：
{"records":[{"date":"YYYY-MM-DD","company":"公司名稱","category":"...","type":"...","amount":123.45,"account_size":"100K","note":"發票號碼","confidence":"high|low"}]}

規則：
- category 只能是：${CATEGORIES.join("、")}。CFD/外匯考試公司（FTMO、The5ers、FundingPips 等）用 CFD考試；期貨考試公司（Topstep、Lucid、Tradeify 等）用 期貨考試；交易所或券商用 券商Live；TradingView、交易日誌等軟體訂閱用 交易輔助程式。
- type 只能是：${TYPES.join("、")}。考試購買＝考試費，重新挑戰＝重置費，軟體＝訂閱費，PropFirm付給交易員的獲利＝Propfirm出金，存錢進券商＝券商入金，從券商領出＝券商出金，報表上的帳戶現有餘額＝券商餘額。
- amount 一律填正數、單位美金。若是其他幣別，用當天大約匯率換成美金，並在 note 寫原幣金額（例如 "原幣 €99"）。
- date 用台北時間的日期。
- 金額為 0、付款失敗、已取消、已全額退款的不要列。
- note 只放發票號碼、訂單號碼或原幣金額。不要放姓名、地址、Email、卡號、帳號等個人資料。
- 看不清楚或不確定的欄位，confidence 填 low。
- 圖片裡沒有任何可記錄的金額，就輸出 {"records":[]}。`;

export async function POST(req: Request) {
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "請先登入" }, { status: 401 });
  if (!process.env.ANTHROPIC_API_KEY) return NextResponse.json({ error: "網站還沒設定 AI 金鑰" }, { status: 500 });

  // 每人每天次數上限，避免被刷爆
  const limit = Number(process.env.AI_DAILY_LIMIT || 30);
  const since = new Date(Date.now() - 24 * 3600e3).toISOString();
  const { count } = await supabase.from("ai_usage").select("id", { count: "exact", head: true }).gte("created_at", since);
  if ((count ?? 0) >= limit) return NextResponse.json({ error: `今天的 AI 辨識次數已用完（每天 ${limit} 次）` }, { status: 429 });

  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File).slice(0, 10);
  if (!files.length) return NextResponse.json({ error: "沒有收到檔案" }, { status: 400 });

  const content: Anthropic.ContentBlockParam[] = [];
  for (const f of files) {
    if (!OK_TYPES.includes(f.type as (typeof OK_TYPES)[number]) || f.size > 5e6) {
      return NextResponse.json({ error: `${f.name}：只支援圖片或 PDF，5MB 以內` }, { status: 400 });
    }
    const data = Buffer.from(await f.arrayBuffer()).toString("base64");
    if (f.type === "application/pdf") {
      content.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data } });
    } else {
      content.push({ type: "image", source: { type: "base64", media_type: f.type as "image/png" | "image/jpeg" | "image/webp" | "image/gif", data } });
    }
  }
  content.push({ type: "text", text: PROMPT });

  await supabase.from("ai_usage").insert({ files: files.length });

  try {
    const client = new Anthropic();
    const msg = await client.messages.create({ model: MODEL, max_tokens: 4000, messages: [{ role: "user", content }] });
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    const json = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
    const records = (Array.isArray(json.records) ? json.records : [])
      .filter((r: Record<string, unknown>) => CATEGORIES.includes(r.category as never) && TYPES.includes(r.type as never) && Number(r.amount) > 0)
      .map((r: Record<string, unknown>) => ({
        date: /^\d{4}-\d{2}-\d{2}$/.test(String(r.date)) ? String(r.date) : new Date().toISOString().slice(0, 10),
        company: String(r.company || "").slice(0, 80),
        category: r.category,
        type: r.type,
        amount: Math.round(Number(r.amount) * 100) / 100,
        account_size: r.account_size ? String(r.account_size).slice(0, 40) : "",
        note: r.note ? String(r.note).slice(0, 200) : "",
        confidence: r.confidence === "low" ? "low" : "high",
      }));
    return NextResponse.json({ records });
  } catch (e) {
    console.error("extract failed", e);
    return NextResponse.json({ error: "辨識失敗，請換一張比較清楚的圖片再試" }, { status: 502 });
  }
}
