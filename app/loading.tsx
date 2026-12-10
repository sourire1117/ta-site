// 換頁時立刻顯示（伺服器還在準備資料時），按下選單不會有卡住的感覺
export default function Loading() {
  return (
    <main aria-busy="true">
      <div className="nav-progress" aria-hidden="true" />
      <div className="hero"><div className="wrap"><div className="sk sk-title" /><div className="sk sk-line" /></div></div>
    </main>
  );
}
