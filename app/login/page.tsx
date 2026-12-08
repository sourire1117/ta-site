import GoogleButton from "./GoogleButton";

export default function Login() {
  return (
    <main className="hero" style={{ minHeight: "70vh" }}>
      <div className="wrap">
        <img className="hero-logo" src="/brand/ta-logo-2026.webp" alt="TA" width={600} height={395} />
        <div className="brandline">Trading Assistant</div>
        <h1>登入／建立帳號</h1>
        <p>只支援 Google 帳號，第一次登入會自動建立帳號。網站不保存任何密碼，你的帳本只有你自己看得到。</p>
        <GoogleButton />
        <p className="mut" style={{ fontSize: 13, marginTop: 16 }}>TA 是資金紀錄工具，不提供投資建議，也不保證交易成果。部分連結與折扣碼含推廣分潤。</p>
      </div>
    </main>
  );
}
