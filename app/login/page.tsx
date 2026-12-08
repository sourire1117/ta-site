import GoogleButton from "./GoogleButton";

export default function Login() {
  return (
    <main className="hero" style={{ minHeight: "70vh" }}>
      <div className="wrap">
        <img className="hero-logo" src="/brand/ta-mark.webp" alt="TA" width={270} height={120} />
        <div className="brandline">Trading Assistant</div>
        <h1>登入 TA</h1>
        <p>只支援 Google 帳號登入，網站不保存任何密碼。你的帳本只有你自己看得到。</p>
        <div style={{ marginTop: 28 }}><GoogleButton /></div>
      </div>
    </main>
  );
}
