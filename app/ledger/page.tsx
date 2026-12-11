import { pageMeta } from "@/lib/seo";
import { supabaseServer } from "@/lib/supabase/server";
import { fmtTWD, fmtUSD, INCOME, staleIds, TWD_RATE, FX_UPDATED, type Rec } from "@/lib/constants";
import MonthlyLine, { type MSeries } from "@/components/MonthlyLine";
import MonthlyBars, { type Month } from "@/components/MonthlyBars";
import SoftwareSpend from "@/components/SoftwareSpend";
import CompanyCompare from "@/components/CompanyCompare";
import { logosFor } from "@/lib/logos";
import AIUpload from "./AIUpload";
import AddForm from "./AddForm";
import RecordTable from "./RecordTable";
import CsvImport from "./CsvImport";
import SkyIcon from "@/components/SkyIcon";
import RangeBar from "./RangeBar";
import ChartCard from "./ChartCard";
import { DEMO } from "@/lib/demo";
import { greeting } from "@/lib/greetings";
import LoginGate from "@/components/LoginGate";
import DemoBanner from "./DemoBanner";

export const metadata = pageMeta("/ledger", "我的帳本", "記錄每一筆 PropFirm 考試費、重置費與出金，看各家公司回本了沒；可上傳發票讓 AI 自動辨識");

export const dynamic = "force-dynamic";

const okYM = (v: unknown) => (typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v) ? v : "");

export default async function Ledger({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const from = okYM(sp.from), to = okYM(sp.to);
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  const meta = auth.user?.user_metadata ?? {};
  const who = String(meta.display_name || meta.full_name || "").trim();
  const demo = !auth.user; // 沒登入：顯示 TEST 示範帳本
  const { data } = demo ? { data: DEMO } : await supabase.from("records").select("id,date,company,category,type,usd,account_size,note").order("date", { ascending: true }).limit(5000);
  const ALL = ((data ?? []) as Rec[]).map((r) => ({ ...r, usd: Number(r.usd) }));
  // 只看選定的時間範圍（月份含頭含尾）；曲線從範圍開頭的 0 開始算
  const stale = staleIds(ALL); // 被新餘額取代的舊餘額、考試裡誤填的餘額：不計入
  const inRange = ALL.filter((r) => (!from || r.date.slice(0, 7) >= from) && (!to || r.date.slice(0, 7) <= to));
  const R = inRange.filter((r) => !stale.has(r.id));
  const minYM = ALL[0]?.date.slice(0, 7) ?? "", maxYM = ALL[ALL.length - 1]?.date.slice(0, 7) ?? "";
  const rangeText = from || to ? `${from || minYM} ～ ${to || maxYM}` : "全部時間";
  const sum = (f: (r: Rec) => boolean) => R.filter(f).reduce((a, r) => a + r.usd, 0);
  const exam = sum((r) => r.category === "CFD考試" || r.category === "期貨考試");
  const broker = sum((r) => r.category === "券商Live");
  const subs = sum((r) => r.category === "交易輔助程式");
  const all = exam + broker + subs;
  const companies = new Set(R.map((r) => r.company)).size;
  const exams = R.filter((r) => r.type === "考試費" || r.type === "重置費").length;
  const payouts = R.filter((r) => r.type === "Propfirm出金" || r.type === "券商出金").length;
  const isExam = (r: Rec) => r.category === "CFD考試" || r.category === "期貨考試";
  // 每月累積：月份軸從第一筆到最後一筆；所有線都從同一個起點（0）開始
  const allMonths: string[] = [];
  if (R.length) {
    let [yy, mm] = R[0].date.slice(0, 7).split("-").map(Number);
    const end = R[R.length - 1].date.slice(0, 7);
    for (;;) { const k = `${yy}-${String(mm).padStart(2, "0")}`; allMonths.push(k); if (k >= end) break; mm++; if (mm > 12) { mm = 1; yy++; } }
  }
  const startMonth = (() => { if (!R.length) return ""; let [y, m] = R[0].date.slice(0, 7).split("-").map(Number); m--; if (!m) { m = 12; y--; } return `${y}-${String(m).padStart(2, "0")}`; })();
  const monthly = (f: (r: Rec) => boolean) => {
    const rows = R.filter(f);
    if (!rows.length) return [null, ...allMonths.map(() => null)];
    const byM = new Map<string, number>();
    rows.forEach((r) => byM.set(r.date.slice(0, 7), (byM.get(r.date.slice(0, 7)) ?? 0) + r.usd));
    let acc = 0;
    return [0, ...allMonths.map((m) => (acc += byM.get(m) ?? 0))]; // 每條線都從第一個月的 0 開始
  };
  // 每日累積（放大圖表時用）
  const dailyOf = (f: (r: Rec) => boolean) => {
    const byD = new Map<string, number>();
    R.filter(f).forEach((r) => byD.set(r.date, (byD.get(r.date) ?? 0) + r.usd));
    let acc = 0;
    return [...byD.keys()].sort().map((d) => ({ d, v: (acc += byD.get(d)!) }));
  };
  const axisMonths = startMonth ? ["起點", ...allMonths] : allMonths;
  const BLUE = "#4f7fd9", ORANGE = "#e0a24a", SLATE = "#7b8aa3";
  const totalLine: MSeries[] = [{ name: "整體總盈虧", color: BLUE, values: monthly(() => true), days: dailyOf(() => true) }];
  const examLine: MSeries[] = [{ name: "考試總盈虧", color: BLUE, values: monthly(isExam), days: dailyOf(isExam) }];
  const cfdFut: MSeries[] = [
    { name: "CFD考試", color: BLUE, values: monthly((r) => r.category === "CFD考試"), days: dailyOf((r) => r.category === "CFD考試") },
    { name: "期貨考試", color: ORANGE, values: monthly((r) => r.category === "期貨考試"), days: dailyOf((r) => r.category === "期貨考試") },
  ].filter((s) => s.values.some((v) => v != null));
  const splitLine: MSeries[] = [
    { name: "考試", color: BLUE, values: monthly(isExam), days: dailyOf(isExam) },
    { name: "券商", color: SLATE, values: monthly((r) => r.category === "券商Live"), days: dailyOf((r) => r.category === "券商Live") },
  ].filter((s) => s.values.some((v) => v != null));

  // 每月：考試花費、下單軟體／輔助程式、PropFirm 出金（中間沒資料的月份補 0）
  const barRows = R.filter((r) => isExam(r) || r.category === "交易輔助程式");
  const months: Month[] = [];
  if (barRows.length) {
    const map = new Map<string, Month>();
    let [yy, mm] = barRows[0].date.slice(0, 7).split("-").map(Number);
    const end = barRows[barRows.length - 1].date.slice(0, 7);
    for (;;) { const k = `${yy}-${String(mm).padStart(2, "0")}`; map.set(k, { m: k, cost: 0, soft: 0, payout: 0, items: [] }); if (k >= end) break; mm++; if (mm > 12) { mm = 1; yy++; } }
    for (const r of barRows) {
      const e = map.get(r.date.slice(0, 7))!;
      const kind = !isExam(r) ? "soft" : r.usd < 0 ? "cost" : "payout";
      if (kind === "soft") e.soft += -r.usd; else if (kind === "cost") e.cost += -r.usd; else e.payout += r.usd;
      e.items!.push({ d: r.date, c: r.company, t: r.type, v: r.usd, k: kind });
    }
    months.push(...map.values());
  }

  // 下單軟體／輔助程式：每個軟體花了多少、幾筆、最近一次
  const softRows = R.filter((r) => r.category === "交易輔助程式");

  // 帳本裡出現過的公司（依使用次數排序），以及每家最常用的分類
  const coStats = new Map<string, Map<string, number>>();
  for (const r of ALL) { const m = coStats.get(r.company) ?? new Map(); m.set(r.category, (m.get(r.category) ?? 0) + 1); coStats.set(r.company, m); }
  const companyList = [...coStats].map(([name, m]) => ({ name, category: [...m].sort((a, b) => b[1] - a[1])[0][0], n: [...m.values()].reduce((a, b) => a + b, 0) }))
    .sort((a, b) => a.category.localeCompare(b.category) || b.n - a.n);

  return (
    <main className={demo ? "demo-mode" : undefined}>
      {demo ? <div className="demo-strip"><span className="demo-strip-tag">DEMO</span>示範模式：以下全部是 TEST 假資料，不是真實交易紀錄</div> : null}
      <div className="hero hero-slide">
        <div className="wrap">
          {demo ? <div className="demo-badge"><span>DEMO</span>示範帳本</div> : null}
          <h1>{who && ALL.length ? <span className="hero-hi"><span className="hero-name"><SkyIcon size={40} />{greeting(who)}</span></span> : null}{!ALL.length ? "丟一張發票，開始記帳" : from || to ? <>這段期間{all < 0 ? "虧損" : "獲利"} <span className={"num " + (all < 0 ? "neg" : "pos")}>{fmtUSD(Math.abs(all))} USD</span></> : all < 0 ? <>還差 <span className="num neg">{fmtUSD(-all)} USD</span> 回到水上</> : <>已經回到水上 <span className="num pos">{fmtUSD(all)} USD</span></>}</h1>
          {ALL.length ? <div className="hero-twd">約 <b className={"num " + (all < 0 ? "neg" : "pos")}>{fmtTWD(Math.abs(all))}</b></div> : null}
          {ALL.length ? <p className="mut" style={{ fontSize: 14 }}>{rangeText} · {R.length} 筆紀錄 · {companies} 間公司 · {exams} 次考試 · {payouts} 次出金</p> : null}
        </div>
      </div>
      <div className="wrap band">
        {demo ? <DemoBanner /> : null}
        {ALL.length ? <RangeBar from={from} to={to} min={minYM} max={maxYM} /> : null}
        <div className="grid3">
          <Tile label="考試總和" v={exam} hint="出金 − 考試費／重置費" />
          <Tile label="券商總和" v={broker} hint="出金＋目前餘額 − 入金" />
          <Tile label="整體總盈虧" v={all} hint={`含訂閱費 ${fmtUSD(subs)} USD（${fmtTWD(subs)}）\n1 USD = ${TWD_RATE} TWD（${FX_UPDATED.slice(5).replace("-", "/")} 更新）`} />
        </div>
        {R.length > 1 ? (
          <>
            <ChartCard title="整體總盈虧曲線" sub="考試、券商、訂閱費全部加總，每個月底的累積金額"><MonthlyLine months={axisMonths} series={totalLine} /></ChartCard>
            <ChartCard title="考試與券商曲線" sub="藍線是考試、灰線是券商，兩條線都從同一個起點 0 USD 開始往下累積"><MonthlyLine months={axisMonths} series={splitLine} /></ChartCard>
            <h2 className="sec-h">考試 <small>CFD考試＋期貨考試</small></h2>
            <p className="sec-sub">只算考試費、重置費、其他費用和 PropFirm 出金，不含券商入出金</p>
              <ChartCard title="考試總盈虧曲線" sub="所有考試加總，每個月底的累積淨額"><MonthlyLine months={axisMonths} series={examLine} height={340} /></ChartCard>
              <ChartCard title="CFD考試／期貨考試曲線" sub="CFD 和期貨分開，各自每個月的累積淨額"><MonthlyLine months={axisMonths} series={cfdFut} height={340} /></ChartCard>
            <ChartCard title="每月考試花費 vs 出金" sub="紅色是當月考試費、重置費、啟用費，藍色是下單軟體／輔助程式訂閱費，綠色是當月 PropFirm 出金；時間範圍用最上面的「時間範圍」選"><MonthlyBars months={months} costLabel="考試花費" payoutLabel="PropFirm 出金" rangeText={rangeText} /></ChartCard>
            <CompanyCompare logos={logosFor(R.map((r) => r.company))} rows={R.filter((r) => isExam(r) || r.category === "券商Live").map((r) => ({ id: r.id, date: r.date, company: r.company, type: r.type, usd: r.usd, note: r.note ?? null, broker: r.category === "券商Live" }))} />
            {softRows.length ? (
              <>
                <h2 className="sec-h">下單軟體／輔助程式開銷</h2>
                <p className="sec-sub">訂閱的看盤、跟單、分析工具。這些只算進「整體總盈虧」，不算進考試或券商</p>
                <div className="card" style={{ marginTop: 14 }}>
                  <SoftwareSpend rows={softRows.map((r) => ({ date: r.date, company: r.company, usd: r.usd }))} months={allMonths} />
                </div>
              </>
            ) : null}
          </>
        ) : null}
        {demo ? (
          <LoginGate label="使用 Google 登入，開始記自己的帳">
            <div className="grid2" style={{ marginTop: 18 }}><AIUpload /><AddForm companies={companyList} /></div>
          </LoginGate>
        ) : (
          <>
            <div className="grid2" style={{ marginTop: 18 }}><AIUpload /><AddForm companies={companyList} /></div>
          </>
        )}
        <div className="card" style={{ marginTop: 18 }}>
          <h3 style={{ fontSize: 18, marginBottom: 8 }}>資金紀錄 <span className="mut" style={{ fontSize: 14, fontWeight: 400 }}>{rangeText}</span></h3>
          <RecordTable rows={[...inRange].reverse()} stale={[...stale]} incomeTypes={INCOME} demo={demo} />
        </div>
        {demo ? <LoginGate label="使用 Google 登入，就能匯入自己的 CSV"><CsvImport /></LoginGate> : <CsvImport />}
      </div>
    </main>
  );
}

// 台北時間的今天：2026年12月9日（週三）
function today() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return `${p.year}年${p.month}月${p.day}日（${String(p.weekday).replace("週", "週")}）`;
}

function Tile({ label, v, hint }: { label: string; v: number; hint: string }) {
  return (
    <div className="card tile">
      <small className="tile-l">{label}</small>
      <b className={"num " + (v < 0 ? "neg" : "pos")}>{fmtUSD(v)} <span style={{ fontSize: "0.45em", opacity: .7 }}>USD</span></b>
      <i className="num">{fmtTWD(v)}</i>
      <small style={{ whiteSpace: "pre-line" }}>{hint}</small>
    </div>
  );
}
