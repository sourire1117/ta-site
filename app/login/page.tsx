import GoogleButton from "./GoogleButton";

export default function Login() {
  return (
    <main className="hero" style={{ minHeight: "70vh" }}>
      <div className="wrap">
        <img className="hero-logo" src="/brand/ta-logo-2026.webp" alt="TA" width={600} height={395} />
        <div className="brandline">Trading Assistant</div>
        <h1>登入／建立帳號</h1>
        <div className="free-tag big">全部功能 全部免費</div>
        <p>免費使用帳本、PropFirm 整理、交易所工具與出金論壇。只用 Google 帳號、不存密碼，帳本只有你看得到。</p>
        <GoogleButton />
        <p className="mut" style={{ fontSize: 13, marginTop: 16 }}>TA 是資金紀錄工具，不提供投資建議，也不保證交易成果。TA 不收取折扣碼佣金。</p>
      </div>
    </main>
  );
}
