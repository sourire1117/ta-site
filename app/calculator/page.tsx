import Calc from "./Calc";

export const metadata = { title: "口數換算 · TA 交易助教" };

export default function Calculator() {
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>口數換算</h1>
          <p>輸入帳戶資金、願意虧多少和停損距離，馬上算出外匯、黃金、指數與期貨該下幾手（幾口）。</p>
        </div>
      </div>
      <div className="wrap band"><Calc /></div>
    </main>
  );
}
