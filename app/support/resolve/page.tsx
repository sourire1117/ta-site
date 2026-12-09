import Icon from "@/components/Icon";
import { resolveTicket } from "./actions";

export const metadata = { title: "結案 · TA PropFirm 交易助教", robots: { index: false } };

// 站長從 Gmail 信裡點進來，按按鈕才結案（避免信箱自動掃描連結就誤結案）
export default async function Resolve({ searchParams }: { searchParams: Promise<{ t?: string; done?: string }> }) {
  const { t = "", done } = await searchParams;
  return (
    <main className="hero" style={{ minHeight: "60vh" }}>
      <div className="wrap">
        <h1>{done === "1" ? "已結案 ✓" : done === "0" ? "這封信已經結案，或連結無效" : "把這封客服信標記為已解決？"}</h1>
        {done ? <p>對方現在可以再寄新的問題了。</p> : (
          <form action={resolveTicket} style={{ marginTop: 20 }}>
            <input type="hidden" name="t" value={t} />
            <button className="btn pri">確認已解決</button>
          </form>
        )}
      </div>
    </main>
  );
}
