import GoogleButton from "./GoogleButton";

export default function Login() {
  return (
    <main className="hero" style={{ minHeight: "70vh" }}>
      <div className="wrap">
        <img className="hero-logo" src="/brand/ta-logo-2026.webp" alt="TA" width={600} height={395} />
        <div className="brandline">Trading Assistant</div>
        <h1>登入／建立帳號</h1>
        <div className="free-tag big">全部功能 全部免費</div>
        <p>登入後就能免費使用我的帳本、PropFirm 資助考試整理、交易所與輔助工具和出金論壇。只支援 Google 帳號，第一次登入會自動建立帳號；網站不保存任何密碼，你的帳本只有你自己看得到。</p>
        <GoogleButton />
        <p className="mut" style={{ fontSize: 13, marginTop: 16 }}>TA 是資金紀錄工具，不提供投資建議，也不保證交易成果。TA 不收取折扣碼佣金。</p>
      </div>
    </main>
  );
}
