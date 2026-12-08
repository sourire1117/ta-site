export const metadata = { title: "論壇 · TA 交易助教" };

const BOARDS = [
  ["📝", "考試心得", "過關、爆倉、一致性怎麼處理，分享你的經驗。"],
  ["❓", "規則問答", "看不懂的回撤算法、新聞規則、出金條件，一起討論。"],
  ["💸", "出金分享", "出金多久到帳、用什麼方式，給後面的人參考。"],
  ["🛠", "工具與資源", "交易日誌、跟單軟體、指標，好用的都可以推。"],
];

export default function Forum() {
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>交易員論壇</h1>
          <p>考試心得、規則問題、出金分享。會員自己發文、自己討論。</p>
        </div>
      </div>
      <div className="wrap band">
        <div className="grid2">
          {BOARDS.map(([i, t, d]) => (
            <div className="card" key={t} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ fontSize: 30 }}>{i}</div>
              <div>
                <h3 style={{ fontSize: 18 }}>{t} <span className="pill" style={{ marginLeft: 6 }}>即將開放</span></h3>
                <p className="mut" style={{ margin: "6px 0 0", fontSize: 15 }}>{d}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="note">論壇開放後，登入的會員都能發文。每篇貼文都有「檢舉」按鈕，被檢舉的內容會先隱藏，等站長看過再決定。禁止推銷、喊單、帶單與不實績效。</div>
      </div>
    </main>
  );
}
