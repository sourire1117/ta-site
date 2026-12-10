import Icon from "@/components/Icon";
import { resolveTicket } from "./actions";

export const metadata = { title: "結案 · TA PropFirm 交易助教", robots: { index: false } };

// 站長從 Gmail 信裡點進來，按按鈕才結案（避免信箱自動掃描連結就誤結案）
export default async function Resolve({ searchParams }: { searchParams: Promise<{ t?: string; done?: string; who?: string; k?: string; at?: string; s?: string }> }) {
  const { t = "", done, who, k, at, s: snip } = await searchParams;
  return (
    <main className="hero" style={{ minHeight: "60vh" }}>
      <div className="wrap">
        <h1>{done === "1" ? "已結案 ✓" : done === "0" ? "這封信已經結案，或連結無效" : "把這封客服信標記為已解決？"}</h1>
        {done ? <p>{who ? `${who} ` : "對方"}現在可以再寄新的問題了</p> : (
          <>
          {who ? (
            <div className="card resolve-who">
              <div><span className="mut">會員</span><b>{who}</b></div>
              {k ? <div><span className="mut">類型</span><b>{k}</b></div> : null}
              {at ? <div><span className="mut">寄出時間</span><b>{at}</b></div> : null}
              {snip ? <div><span className="mut">內容開頭</span><b style={{ fontWeight: 500 }}>{snip}{snip.length >= 60 ? "…" : ""}</b></div> : null}
            </div>
          ) : null}
          <p className="mut" style={{ fontSize: 14 }}>請確認是這位會員的信再結案</p>
          <form action={resolveTicket} style={{ marginTop: 14 }}>
            <input type="hidden" name="t" value={t} />
            <input type="hidden" name="who" value={who ?? ""} />
            <button className="btn pri">確認結案{who ? `：${who}` : ""}</button>
          </form>
          </>
        )}
      </div>
    </main>
  );
}
