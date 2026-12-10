import Icon from "@/components/Icon";
import Calc from "./Calc";

export const metadata = { title: "倉位換算 · TA PropFirm 交易助教" };

const HOW: [string, string, string][] = [
  ["1", "選商品", "外匯、黃金、指數 CFD 或期貨"],
  ["2", "設帳戶與風險", "這筆最多願意虧多少"],
  ["3", "填停損距離", "自動算出要下幾手（幾口）"],
];

export default function Calculator() {
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1 style={{ marginTop: 12 }}>倉位換算</h1>
          <p>輸入資金、願意虧多少和停損距離，馬上算出外匯、黃金、指數與期貨該下幾手／幾口。</p>
          <ol className="calc-how">
            {HOW.map(([n, t, d]) => <li key={t} className="how-step"><i className="how-n">{n}</i><div><b>{t}</b><span>{d}</span></div></li>)}
          </ol>
        </div>
      </div>
      <div className="wrap band">
        <Calc />
        <div className="calc-extra">
          <div className="card calc-tips">
            <h3><span className="tips-bulb" aria-hidden="true"><Icon name="bulb" size={26} /></span>小提醒</h3>
            <ul>
              <li>PropFirm 考試建議每筆風險 <b>0.25%～1%</b>，連錯幾次也不會碰到每日虧損。</li>
              <li>算出來的手數一律<b>無條件捨去</b>，寧可小一點，不要超過風險。</li>
              <li>黃金 1 手＝100 盎司，價格動 1 美元＝每手 $100。</li>
              <li>微型期貨（MNQ、MES、MGC）是標準合約的 1/10，資金小先從微型開始。</li>
              <li>不同券商的合約大小可能不同，下單前在平台上確認一次。</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
