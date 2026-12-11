import { pageMeta } from "@/lib/seo";
import Icon from "@/components/Icon";
import { PRESETS } from "@/lib/instruments";
import Calc from "./Calc";

export const metadata = pageMeta("/calculator", "倉位換算", "輸入帳戶資金、風險與停損，算出外匯、黃金、指數與期貨該下幾手、幾口");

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
          <p>輸入資金、願意虧多少和停損距離，馬上算出外匯、黃金、指數與期貨該下幾手／幾口</p>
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
              <li>PropFirm 考試建議每筆風險 <b>0.25%～1%</b>，連錯幾次也不會碰到每日虧損</li>
              <li>算出來的建議下單量一律<b>無條件捨去</b>：外匯／CFD 捨到 <b>0.01 手</b>（所以會看到 1.9、2.15 手），期貨捨到 <b>1 口</b>；結果頁另外列出「精算口數（未捨去）」給你對照</li>
              <li>各商品的合約大小與每點價值見下方「商品規格」，是常見的預設值</li>
              <li>微型期貨（MNQ、MES、MGC）是標準合約的 1/10，資金小先從微型開始</li>
              <li>不同券商的合約大小可能不同，下單前在平台上確認一次</li>
            </ul>
          </div>
        </div>
        <section className="card calc-spec">
          <h3>商品規格（預設值）</h3>
          <p className="mut">換算用的合約大小與每點價值。外匯／CFD 依券商合約可能不同，下單前請到 MT5／cTrader 的「商品規格」確認；期貨為 CME 標準合約</p>
          <div className="scroll">
            <table>
              <thead><tr><th>商品</th><th>類別</th><th>停損單位</th><th className="r">每手／每口、動 1 單位</th><th className="r">取整單位</th><th>說明</th></tr></thead>
              <tbody>{PRESETS.filter((p) => p.key !== "custom").map((p) => (
                <tr key={p.key}><td><b>{p.short}</b></td><td className="mut">{p.group}</td><td>{p.unit}</td><td className="r num">${p.per.toLocaleString("en-US")}</td><td className="r num">{p.step < 1 ? `${p.step} 手` : `${p.step} 口`}</td><td className="mut" style={{ fontSize: 12.5 }}>{p.hint}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
