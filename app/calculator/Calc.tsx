"use client";
import { TWD_RATE } from "@/lib/constants";
import Icon from "@/components/Icon";
// 倉位換算：帳戶資金 × 風險 ÷（停損距離 × 每口每單位價值）＝ 口數。另算止盈、盈虧比與 PropFirm 每日虧損還能錯幾次。
import { useMemo, useState } from "react";

type Preset = { key: string; group: string; short: string; name: string; unit: string; per: number; step: number; hint: string };
const PRESETS: Preset[] = [
  { key: "eurusd", group: "外匯", short: "EURUSD 等", name: "EURUSD／GBPUSD／AUDUSD 等（報價為 USD）", unit: "pips", per: 10, step: 0.01, hint: "標準 1 手＝10 萬單位，每 1 pip 約 $10" },
  { key: "xauusd", group: "外匯 CFD", short: "XAUUSD 黃金", name: "XAUUSD 黃金", unit: "美元價差", per: 100, step: 0.01, hint: "1 手＝100 盎司；價格動 $1（例如 2650.0→2649.0）每手 $100" },
  { key: "xagusd", group: "外匯 CFD", short: "XAGUSD 白銀", name: "XAGUSD 白銀", unit: "美元價差", per: 5000, step: 0.01, hint: "1 手＝5000 盎司；價格動 $1 每手 $5000（動 $0.01 每手 $50）" },
  { key: "nas100", group: "外匯 CFD", short: "NAS100／US30", name: "NAS100／US30 指數 CFD", unit: "點", per: 1, step: 0.01, hint: "依券商合約大小，常見每手每點 $1，部分券商是 $10，請到 MT5 商品規格確認" },
  { key: "btcusd", group: "外匯 CFD", short: "BTCUSD", name: "BTCUSD 比特幣 CFD", unit: "美元價差", per: 1, step: 0.01, hint: "常見 1 手＝1 BTC，價格動 $1 每手 $1，依券商合約大小為準" },
  { key: "mnq", group: "期貨", short: "MNQ", name: "MNQ 微型那斯達克 100", unit: "點", per: 2, step: 1, hint: "每點 $2（最小跳動 0.25 點＝$0.5）" },
  { key: "nq", group: "期貨", short: "NQ", name: "NQ 那斯達克 100", unit: "點", per: 20, step: 1, hint: "每點 $20（最小跳動 0.25 點＝$5）" },
  { key: "mes", group: "期貨", short: "MES", name: "MES 微型標普 500", unit: "點", per: 5, step: 1, hint: "每點 $5（最小跳動 0.25 點＝$1.25）" },
  { key: "es", group: "期貨", short: "ES", name: "ES 標普 500", unit: "點", per: 50, step: 1, hint: "每點 $50（最小跳動 0.25 點＝$12.5）" },
  { key: "mym", group: "期貨", short: "MYM", name: "MYM 微型道瓊", unit: "點", per: 0.5, step: 1, hint: "每點 $0.5" },
  { key: "ym", group: "期貨", short: "YM", name: "YM 道瓊", unit: "點", per: 5, step: 1, hint: "每點 $5" },
  { key: "mgc", group: "期貨", short: "MGC", name: "MGC 微型黃金期貨", unit: "美元價差", per: 10, step: 1, hint: "10 盎司；價格動 $1 每口 $10" },
  { key: "gc", group: "期貨", short: "GC", name: "GC 黃金期貨", unit: "美元價差", per: 100, step: 1, hint: "100 盎司；價格動 $1 每口 $100（最小跳動 $0.1＝$10）" },
  { key: "mcl", group: "期貨", short: "MCL", name: "MCL 微型原油", unit: "美元價差", per: 100, step: 1, hint: "100 桶；價格動 $1 每口 $100" },
  { key: "cl", group: "期貨", short: "CL", name: "CL 原油", unit: "美元價差", per: 1000, step: 1, hint: "1000 桶；價格動 $1 每口 $1000（最小跳動 $0.01＝$10）" },
  { key: "custom", group: "自訂", short: "自訂商品", name: "自訂商品", unit: "單位", per: 1, step: 0.01, hint: "自己填「每手／每口，價格動 1 單位賺賠多少 USD」" },
];
const GROUPS = ["外匯", "外匯 CFD", "期貨", "自訂"];
const usd = (v: number) => "$" + (Number.isFinite(v) ? v : 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const twd = (v: number) => "NT$" + Math.round((Number.isFinite(v) ? v : 0) * TWD_RATE).toLocaleString("en-US") + " 新台幣";
const num = (s: string) => { const n = parseFloat(String(s).replace(/,/g, "")); return Number.isFinite(n) ? n : 0; };
const unitWord = (u: string) => (u === "pips" ? "pips" : u === "點" ? "點" : u === "美元價差" ? "美元" : "單位");

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return <button type="button" className="btn sm" aria-pressed={on} onClick={onClick}
    style={on ? { background: "var(--acc)", color: "#fff", borderColor: "var(--acc)" } : { background: "#fff" }}>{children}</button>;
}
function Field({ id, label, suffix, value, onChange, hint }: { id: string; label: string; suffix?: string; value: string; onChange: (v: string) => void; hint?: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div style={{ position: "relative" }}>
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} style={{ paddingRight: suffix ? 64 : undefined }} />
        {suffix ? <span className="mut" style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 13, pointerEvents: "none" }}>{suffix}</span> : null}
      </div>
      {hint ? <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>{hint}</div> : null}
    </div>
  );
}

export default function Calc() {
  const [group, setGroup] = useState("外匯 CFD");
  const [pk, setPk] = useState("xauusd");
  const p = PRESETS.find((x) => x.key === pk)!;
  const [per, setPer] = useState(String(p.per));
  const [balance, setBalance] = useState("100000");
  const [mode, setMode] = useState<"pct" | "usd">("pct");
  const [risk, setRisk] = useState("1");
  const [stopMode, setStopMode] = useState<"dist" | "price">("dist");
  const [stop, setStop] = useState("5");
  const [entry, setEntry] = useState("2650");
  const [sl, setSl] = useState("2645");
  const [tp, setTp] = useState("10");
  const [dll, setDll] = useState("");
  // 口數對照表：可以切換「金額」或「百分比」，五個數字都能自己改
  const [qMode, setQMode] = useState<"usd" | "pct" | "stop">("usd");
  const [qUsd, setQUsd] = useState<string[] | null>(null); // null＝跟著目前風險自動帶
  const [qPct, setQPct] = useState<string[]>(["0.5", "1", "1.5", "2"]);
  const [qStop, setQStop] = useState<string[] | null>(null); // null＝跟著目前停損自動帶

  const pick = (k: string) => { const n = PRESETS.find((x) => x.key === k)!; setPk(k); setPer(String(n.per)); };
  const lotWord = p.group === "期貨" ? "口" : "手";

  const r = useMemo(() => {
    const bal = num(balance);
    const riskUsd = mode === "pct" ? (bal * num(risk)) / 100 : num(risk);
    const dist = stopMode === "price" ? Math.abs(num(entry) - num(sl)) : num(stop);
    const perLot = dist * num(per);
    const raw = perLot > 0 ? riskUsd / perLot : 0;
    const lots = Math.floor(raw / p.step + 1e-9) * p.step;
    const actual = lots * perLot;
    const tpDist = num(tp);
    const profit = lots * tpDist * num(per);
    const rr = dist > 0 && tpDist > 0 ? tpDist / dist : 0;
    const dllUsd = num(dll);
    const hits = dllUsd > 0 && actual > 0 ? Math.floor(dllUsd / actual) : 0;
    const base = Math.max(50, Math.round(riskUsd / 50) * 50);
    const autoUsd = [base - 50, base, base + 50, base + 100].map((v) => String(Math.max(50, v)));
    const sd = dist > 0 ? dist : 5, st = sd >= 20 ? 5 : sd >= 4 ? 0.5 : 0.1;
    const autoStop = [sd - st, sd, sd + st, sd + 2 * st].map((v) => String(+Math.max(st, v).toFixed(2)));
    const vals = qMode === "usd" ? (qUsd ?? autoUsd) : qMode === "pct" ? qPct : (qStop ?? autoStop);
    const quick = vals.map((v, i) => {
      // 停損模式：風險固定（上面設定的），停損距離不同 → 手數不同
      const ru = qMode === "usd" ? num(v) : qMode === "pct" ? (bal * num(v)) / 100 : riskUsd;
      const pl = qMode === "stop" ? num(v) * num(per) : perLot;
      const l = pl > 0 ? Math.floor(ru / pl / p.step + 1e-9) * p.step : 0;
      return { i, v, ru, l, loss: l * pl };
    });
    return { riskUsd, dist, perLot, raw, lots, actual, profit, rr, hits, quick, pct: bal > 0 ? (actual / bal) * 100 : 0 };
  }, [balance, mode, risk, stopMode, stop, entry, sl, per, p.step, tp, dll, qMode, qUsd, qPct, qStop]);

  const fmtLots = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: p.step < 1 ? 2 : 0 });
  const riskOver = r.raw > 0 && r.lots === 0;

  return (
    <div className="grid2" style={{ alignItems: "start", gridTemplateColumns: "minmax(0,1.15fr) minmax(0,1fr)" }}>
      <div style={{ display: "grid", gap: 16 }}>
        <section className="card">
          <h2 style={{ fontSize: 16, marginBottom: 10 }}>① 選商品</h2>
          <div role="tablist" aria-label="商品類別" style={{ display: "flex", gap: 4, background: "var(--soft)", padding: 4, borderRadius: 12, marginBottom: 10 }}>
            {GROUPS.map((g) => (
              <button key={g} role="tab" type="button" aria-selected={group === g} onClick={() => { setGroup(g); pick(PRESETS.find((x) => x.group === g)!.key); }}
                style={{ flex: 1, minHeight: 36, border: 0, borderRadius: 9, cursor: "pointer", fontWeight: 500, background: group === g ? "var(--card)" : "transparent", color: group === g ? "var(--ink)" : "var(--mut)", boxShadow: group === g ? "0 1px 3px #1f27331a" : "none" }}>{g}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {PRESETS.filter((x) => x.group === group).map((x) => <Chip key={x.key} on={pk === x.key} onClick={() => pick(x.key)}>{x.short}</Chip>)}
          </div>
          <p className="mut" style={{ fontSize: 13, margin: "10px 0 0", padding: "8px 10px", background: "var(--soft)", borderRadius: 10 }}><Icon name="info" size={14} className="ic-in" />️ {p.name}：{p.hint}</p>
          <Field id="per" label={`每${lotWord}價值：價格每動 1 ${unitWord(p.unit)}，1 ${lotWord}賺／賠多少 USD`} suffix={`USD／${lotWord}`} value={per} onChange={setPer} hint={<>選好商品會自動帶入，一般不用改。例如 {p.short} 填 {p.per}，代表持有 1 {lotWord}、價格動 1 {unitWord(p.unit)}，盈虧就是 ${Number(p.per).toLocaleString("en-US")} USD。不確定的話，到交易軟體的「商品規格」查合約大小</>} />
        </section>

        <section className="card">
          <h2 style={{ fontSize: 16, marginBottom: 6 }}>② 帳戶與風險</h2>
          <Field id="bal" label="帳戶資金" suffix="USD" value={balance} onChange={setBalance} />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
            {["25000", "50000", "100000", "150000", "200000"].map((v) => <Chip key={v} on={balance === v} onClick={() => setBalance(v)}>${Number(v) / 1000}K</Chip>)}
          </div>
          <label htmlFor="risk">這筆單願意虧多少</label>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}><input id="risk" inputMode="decimal" value={risk} onChange={(e) => setRisk(e.target.value)} /></div>
            <div role="group" aria-label="風險單位" style={{ display: "flex", gap: 4 }}>
              <Chip on={mode === "pct"} onClick={() => setMode("pct")}>%</Chip>
              <Chip on={mode === "usd"} onClick={() => setMode("usd")}>USD</Chip>
            </div>
          </div>
          {mode === "pct" ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {["0.25", "0.5", "1", "2"].map((v) => <Chip key={v} on={risk === v} onClick={() => setRisk(v)}>{v}%</Chip>)}
            </div>
          ) : null}
        </section>

        <section className="card">
          <h2 style={{ fontSize: 16, marginBottom: 10 }}>③ 停損與止盈</h2>
          <div role="group" aria-label="停損輸入方式" style={{ display: "flex", gap: 6 }}>
            <Chip on={stopMode === "dist"} onClick={() => setStopMode("dist")}>輸入停損距離</Chip>
            <Chip on={stopMode === "price"} onClick={() => setStopMode("price")}>輸入進場價＋停損價</Chip>
          </div>
          {stopMode === "dist" ? (
            <Field id="stop" label="停損距離" suffix={unitWord(p.unit)} value={stop} onChange={setStop} />
          ) : (
            <div className="grid2" style={{ gap: 10 }}>
              <Field id="entry" label="進場價" value={entry} onChange={setEntry} />
              <Field id="sl" label="停損價" value={sl} onChange={setSl} hint={`距離 ${r.dist.toLocaleString("en-US", { maximumFractionDigits: 5 })} ${unitWord(p.unit)}`} />
            </div>
          )}
          <Field id="tp" label="止盈距離（選填，用來算盈虧比）" suffix={unitWord(p.unit)} value={tp} onChange={setTp} />
          <Field id="dll" label="PropFirm 每日虧損上限（選填）" suffix="USD" value={dll} onChange={setDll} hint="填了會告訴你，照這個風險一天最多能連虧幾次" />
        </section>
      </div>

      <div style={{ position: "sticky", top: 130, display: "grid", gap: 16 }}>
        <section className="card calc-res">
          <div className="mut" style={{ fontSize: 14 }}>建議下單 · {p.short}</div>
          <div className="num" style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.05, margin: "6px 0", color: riskOver ? "var(--neg)" : "var(--acc2)" }}>
            {fmtLots(r.lots)} <span style={{ fontSize: 22 }}>{lotWord}</span>
          </div>
          {riskOver ? <p className="neg" style={{ fontSize: 14, margin: "0 0 8px" }}>風險太小，連最小 {p.step} {lotWord} 都會超過，請放寬停損或提高風險</p> : null}
          <div style={{ height: 8, background: "#dfe6f0", borderRadius: 6, overflow: "hidden" }} aria-hidden="true">
            <div style={{ width: `${Math.min(100, r.riskUsd ? (r.actual / r.riskUsd) * 100 : 0)}%`, height: "100%", background: "var(--acc)" }} />
          </div>
          <div className="mut" style={{ fontSize: 12, marginTop: 4 }}>實際風險用掉設定的 {r.riskUsd ? Math.round((r.actual / r.riskUsd) * 100) : 0}%（口數無條件捨去）</div>
          <table style={{ marginTop: 12 }}>
            <tbody>
              <tr><td className="mut">設定的風險</td><td className="r num">{usd(r.riskUsd)} USD<br /><small className="mut">{twd(r.riskUsd)}</small></td></tr>
              <tr><td className="mut">實際打到停損會虧</td><td className="r num neg">{usd(r.actual)} USD<br /><small className="mut">{twd(r.actual)} · 帳戶 {r.pct.toFixed(2)}%</small></td></tr>
              <tr><td className="mut">每{lotWord}打到停損虧</td><td className="r num">{usd(r.perLot)} USD</td></tr>
              {num(tp) > 0 ? <tr><td className="mut">打到止盈會賺</td><td className="r num pos">{usd(r.profit)} USD<br /><small className="mut">{twd(r.profit)}</small></td></tr> : null}
              {r.rr > 0 ? <tr><td className="mut">盈虧比</td><td className="r num" style={{ fontWeight: 600, color: r.rr >= 2 ? "var(--pos)" : r.rr >= 1 ? "var(--ink)" : "var(--neg)" }}>1 : {r.rr.toFixed(2)}</td></tr> : null}
              {r.hits > 0 ? <tr><td className="mut">一天最多可連虧</td><td className="r num">{r.hits} 次就碰到每日虧損</td></tr> : null}
              <tr><td className="mut">精算口數（未捨去）</td><td className="r num">{r.raw.toFixed(3)}</td></tr>
            </tbody>
          </table>
        </section>

        <section className="card">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
            <h3 style={{ fontSize: 15, margin: 0 }}>{lotWord}數對照表</h3>
            <div role="group" aria-label="對照方式" style={{ marginLeft: "auto", display: "flex", gap: 4 }}>
              <Chip on={qMode === "usd"} onClick={() => setQMode("usd")}>金額</Chip>
              <Chip on={qMode === "pct"} onClick={() => setQMode("pct")}>百分比</Chip>
              <Chip on={qMode === "stop"} onClick={() => setQMode("stop")}>停損</Chip>
            </div>
          </div>
          <p className="mut" style={{ fontSize: 12.5, margin: "0 0 6px" }}>{qMode === "usd" ? `這單願意虧多少 USD？四個數字都可以直接改，停損距離用上面填的 ${r.dist ? r.dist.toLocaleString("en-US") : "—"} ${unitWord(p.unit)}` : qMode === "pct" ? `佔帳戶資金的百分比，四個數字都可以直接改，停損距離用上面填的 ${r.dist ? r.dist.toLocaleString("en-US") : "—"} ${unitWord(p.unit)}` : `停損距離不同時要下幾${lotWord}？風險固定用上面設定的 ${usd(r.riskUsd)} USD`}</p>
          <table className="qtable">
            <thead><tr><th>{qMode === "usd" ? "願意虧（USD）" : qMode === "pct" ? "風險（%）" : `停損距離（${unitWord(p.unit)}）`}</th><th className="r">{qMode === "usd" ? "佔帳戶" : qMode === "pct" ? "願意虧" : "實際會虧"}</th><th className="r">{lotWord}數</th></tr></thead>
            <tbody>{r.quick.map((q) => (
              <tr key={q.i}>
                <td><input className={"qin q-" + qMode} aria-label={`第 ${q.i + 1} 個數字`} inputMode="decimal" value={q.v}
                  onChange={(e) => { const v = e.target.value; const cur = r.quick.map((x) => x.v); cur[q.i] = v; if (qMode === "usd") setQUsd(cur); else if (qMode === "pct") setQPct(cur); else setQStop(cur); }} /></td>
                <td className="r num">{qMode === "usd" ? <span className="q-pct">{num(balance) > 0 ? ((q.ru / num(balance)) * 100).toFixed(2) + "%" : "—"}</span> : <span className="q-loss">−{usd(qMode === "stop" ? q.loss : q.ru)}</span>}</td>
                <td className="r num q-lots">{fmtLots(q.l)} <small>{lotWord}</small></td>
              </tr>
            ))}</tbody>
          </table>
          {(qMode === "usd" && qUsd) || (qMode === "stop" && qStop) ? <button type="button" className="btn sm" style={{ marginTop: 8 }} onClick={() => (qMode === "usd" ? setQUsd(null) : setQStop(null))}>依目前設定重新帶入</button> : null}
          <div className="note">點差、手續費、滑價沒有算進去。考 PropFirm 時也要留意每日虧損與最大回撤</div>
        </section>
      </div>
    </div>
  );
}
