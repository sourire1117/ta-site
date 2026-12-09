"use client";
// 口數換算：帳戶資金 × 風險 ÷（停損距離 × 每口每單位價值）＝ 口數
import { useMemo, useState } from "react";

type Preset = { key: string; group: string; name: string; unit: string; per: number; step: number; hint: string };
const PRESETS: Preset[] = [
  { key: "eurusd", group: "外匯", name: "EURUSD／GBPUSD／AUDUSD 等（報價為 USD）", unit: "pips", per: 10, step: 0.01, hint: "標準 1 手＝10 萬單位，每 1 pip 約 $10" },
  { key: "xauusd", group: "外匯 CFD", name: "XAUUSD 黃金", unit: "美元價差", per: 100, step: 0.01, hint: "1 手＝100 盎司；價格動 $1（例如 2650.0→2649.0）每手 $100" },
  { key: "xagusd", group: "外匯 CFD", name: "XAGUSD 白銀", unit: "美元價差", per: 5000, step: 0.01, hint: "1 手＝5000 盎司；價格動 $1 每手 $5000（動 $0.01 每手 $50）" },
  { key: "nas100", group: "外匯 CFD", name: "NAS100／US30 指數 CFD", unit: "點", per: 1, step: 0.01, hint: "依券商合約大小，常見每手每點 $1，部分券商是 $10，請到 MT5 商品規格確認" },
  { key: "btcusd", group: "外匯 CFD", name: "BTCUSD 比特幣 CFD", unit: "美元價差", per: 1, step: 0.01, hint: "常見 1 手＝1 BTC，價格動 $1 每手 $1，依券商合約大小為準" },
  { key: "es", group: "期貨", name: "ES 標普 500", unit: "點", per: 50, step: 1, hint: "每點 $50（最小跳動 0.25 點＝$12.5）" },
  { key: "mes", group: "期貨", name: "MES 微型標普 500", unit: "點", per: 5, step: 1, hint: "每點 $5（最小跳動 0.25 點＝$1.25）" },
  { key: "nq", group: "期貨", name: "NQ 那斯達克 100", unit: "點", per: 20, step: 1, hint: "每點 $20（最小跳動 0.25 點＝$5）" },
  { key: "mnq", group: "期貨", name: "MNQ 微型那斯達克 100", unit: "點", per: 2, step: 1, hint: "每點 $2（最小跳動 0.25 點＝$0.5）" },
  { key: "ym", group: "期貨", name: "YM 道瓊", unit: "點", per: 5, step: 1, hint: "每點 $5" },
  { key: "mym", group: "期貨", name: "MYM 微型道瓊", unit: "點", per: 0.5, step: 1, hint: "每點 $0.5" },
  { key: "gc", group: "期貨", name: "GC 黃金期貨", unit: "美元價差", per: 100, step: 1, hint: "100 盎司；價格動 $1 每口 $100（最小跳動 $0.1＝$10）" },
  { key: "mgc", group: "期貨", name: "MGC 微型黃金期貨", unit: "美元價差", per: 10, step: 1, hint: "10 盎司；價格動 $1 每口 $10" },
  { key: "cl", group: "期貨", name: "CL 原油", unit: "美元價差", per: 1000, step: 1, hint: "1000 桶；價格動 $1 每口 $1000（最小跳動 $0.01＝$10）" },
  { key: "mcl", group: "期貨", name: "MCL 微型原油", unit: "美元價差", per: 100, step: 1, hint: "100 桶；價格動 $1 每口 $100" },
  { key: "custom", group: "自訂", name: "自訂商品", unit: "單位", per: 1, step: 0.01, hint: "自己填「每手／每口，價格動 1 單位賺賠多少 USD」" },
];
const usd = (v: number) => "$" + v.toLocaleString("en-US", { maximumFractionDigits: 2 });
const twd = (v: number) => "NT$" + Math.round(v * 32).toLocaleString("en-US");
const num = (s: string) => { const n = parseFloat(s); return Number.isFinite(n) ? n : 0; };

export default function Calc() {
  const [pk, setPk] = useState("xauusd");
  const p = PRESETS.find((x) => x.key === pk)!;
  const [balance, setBalance] = useState("100000");
  const [mode, setMode] = useState<"pct" | "usd">("pct");
  const [risk, setRisk] = useState("1");
  const [stop, setStop] = useState("5");
  const [per, setPer] = useState(String(p.per));

  const r = useMemo(() => {
    const riskUsd = mode === "pct" ? (num(balance) * num(risk)) / 100 : num(risk);
    const perLot = num(stop) * num(per); // 每手停損會虧多少
    const raw = perLot > 0 ? riskUsd / perLot : 0;
    const lots = Math.floor(raw / p.step + 1e-9) * p.step;
    return { riskUsd, perLot, raw, lots, actual: lots * perLot };
  }, [balance, mode, risk, stop, per, p.step]);

  const lotWord = p.group === "期貨" ? "口" : "手";
  const groups = [...new Set(PRESETS.map((x) => x.group))];
  return (
    <div className="grid2" style={{ alignItems: "start" }}>
      <div className="card">
        <label htmlFor="pk">商品</label>
        <select id="pk" value={pk} onChange={(e) => { const n = PRESETS.find((x) => x.key === e.target.value)!; setPk(n.key); setPer(String(n.per)); }}>
          {groups.map((g) => <optgroup key={g} label={g}>{PRESETS.filter((x) => x.group === g).map((x) => <option key={x.key} value={x.key}>{x.name}</option>)}</optgroup>)}
        </select>
        <p className="mut" style={{ fontSize: 13, margin: "6px 0 0" }}>{p.hint}</p>

        <label htmlFor="bal">帳戶資金（USD）</label>
        <input id="bal" inputMode="decimal" value={balance} onChange={(e) => setBalance(e.target.value)} />

        <label htmlFor="risk">這筆單願意虧多少</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input id="risk" inputMode="decimal" value={risk} onChange={(e) => setRisk(e.target.value)} />
          <div role="group" aria-label="風險單位" style={{ display: "flex", gap: 4 }}>
            {([["pct", "%"], ["usd", "USD"]] as const).map(([k, l]) => (
              <button key={k} type="button" className="btn sm" aria-pressed={mode === k} onClick={() => setMode(k)}
                style={mode === k ? { background: "var(--acc)", color: "#fff", borderColor: "var(--acc)", minHeight: 44 } : { minHeight: 44 }}>{l}</button>
            ))}
          </div>
        </div>

        <label htmlFor="stop">停損距離（{p.unit}）</label>
        <input id="stop" inputMode="decimal" value={stop} onChange={(e) => setStop(e.target.value)} />

        <label htmlFor="per">每{lotWord}，價格動 1 {p.unit === "pips" ? "pip" : p.unit === "點" ? "點" : p.unit === "美元價差" ? "美元" : "單位"}＝多少 USD</label>
        <input id="per" inputMode="decimal" value={per} onChange={(e) => setPer(e.target.value)} />
      </div>

      <div className="card" style={{ position: "sticky", top: 90 }}>
        <div className="mut" style={{ fontSize: 14 }}>建議下單</div>
        <div className="num" style={{ fontSize: 44, fontWeight: 700, color: "var(--acc2)", lineHeight: 1.1, margin: "4px 0" }}>
          {r.lots > 0 ? r.lots.toLocaleString("en-US", { maximumFractionDigits: 2 }) : "0"} <span style={{ fontSize: 20 }}>{lotWord}</span>
        </div>
        {r.raw > 0 && r.lots === 0 ? <p className="neg" style={{ fontSize: 14 }}>風險太小，連最小 {p.step} {lotWord} 都會超過，請放寬停損距離或提高風險。</p> : null}
        <table style={{ marginTop: 10 }}>
          <tbody>
            <tr><td className="mut">設定的風險</td><td className="r num">{usd(r.riskUsd)} USD<br /><small className="mut">{twd(r.riskUsd)}</small></td></tr>
            <tr><td className="mut">每{lotWord}打到停損虧</td><td className="r num">{usd(r.perLot)} USD</td></tr>
            <tr><td className="mut">實際會虧（無條件捨去後）</td><td className="r num neg">{usd(r.actual)} USD<br /><small className="mut">{twd(r.actual)}</small></td></tr>
            <tr><td className="mut">精算口數（未捨去）</td><td className="r num">{r.raw.toFixed(3)}</td></tr>
          </tbody>
        </table>
        <div className="note">口數一律<b>無條件捨去</b>，確保實際虧損不超過你設定的風險。點差、手續費、滑價沒有算進去；考 PropFirm 時也別忘了每日虧損與最大回撤限制。</div>
      </div>
    </div>
  );
}
