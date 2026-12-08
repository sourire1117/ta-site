import { supabaseServer } from "@/lib/supabase/server";
import { fmtTWD, fmtUSD, INCOME, type Rec } from "@/lib/constants";
import MonthlyLine, { type MSeries } from "@/components/MonthlyLine";
import MonthlyBars, { type Month } from "@/components/MonthlyBars";
import AIUpload from "./AIUpload";
import AddForm from "./AddForm";
import RecordTable from "./RecordTable";
import CsvImport from "./CsvImport";

export const dynamic = "force-dynamic";

export default async function Ledger() {
  const supabase = await supabaseServer();
  const { data } = await supabase.from("records").select("id,date,company,category,type,usd,account_size,note").order("date", { ascending: true }).limit(5000);
  const R = ((data ?? []) as Rec[]).map((r) => ({ ...r, usd: Number(r.usd) }));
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
  const axisMonths = startMonth ? ["起點", ...allMonths] : allMonths;
  const BLUE = "#4f7fd9", ORANGE = "#e0a24a", SLATE = "#7b8aa3";
  const totalLine: MSeries[] = [{ name: "整體總盈虧", color: BLUE, values: monthly(() => true) }];
  const examLine: MSeries[] = [{ name: "考試總盈虧", color: BLUE, values: monthly(isExam) }];
  const cfdFut: MSeries[] = [
    { name: "CFD考試", color: BLUE, values: monthly((r) => r.category === "CFD考試") },
    { name: "期貨考試", color: ORANGE, values: monthly((r) => r.category === "期貨考試") },
  ].filter((s) => s.values.some((v) => v != null));
  const splitLine: MSeries[] = [
    { name: "考試", color: BLUE, values: monthly(isExam) },
    { name: "券商", color: SLATE, values: monthly((r) => r.category === "券商Live") },
  ].filter((s) => s.values.some((v) => v != null));
  const brokerLine: MSeries[] = [{ name: "券商總盈虧", color: SLATE, values: monthly((r) => r.category === "券商Live") }];

  // 每月：考試花費 vs Propfirm 出金（中間沒資料的月份補 0）
  const examRows = R.filter(isExam);
  const months: Month[] = [];
  if (examRows.length) {
    const map = new Map<string, Month>();
    let [yy, mm] = examRows[0].date.slice(0, 7).split("-").map(Number);
    const end = examRows[examRows.length - 1].date.slice(0, 7);
    for (;;) { const k = `${yy}-${String(mm).padStart(2, "0")}`; map.set(k, { m: k, cost: 0, payout: 0 }); if (k >= end) break; mm++; if (mm > 12) { mm = 1; yy++; } }
    for (const r of examRows) { const e = map.get(r.date.slice(0, 7))!; if (r.usd < 0) e.cost += -r.usd; else e.payout += r.usd; }
    months.push(...map.values());
  }

  // 帳本裡出現過的公司（依使用次數排序），以及每家最常用的分類
  const coStats = new Map<string, Map<string, number>>();
  for (const r of R) { const m = coStats.get(r.company) ?? new Map(); m.set(r.category, (m.get(r.category) ?? 0) + 1); coStats.set(r.company, m); }
  const companyList = [...coStats].map(([name, m]) => ({ name, category: [...m].sort((a, b) => b[1] - a[1])[0][0], n: [...m.values()].reduce((a, b) => a + b, 0) }))
    .sort((a, b) => a.category.localeCompare(b.category) || b.n - a.n);

  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>{!R.length ? "丟一張發票，開始記帳" : all < 0 ? <>還差 <span className="num neg">{fmtUSD(-all)}</span> 回到水上</> : <>已經回到水上 <span className="num pos">{fmtUSD(all)}</span></>}</h1>
          <p>考試費、重置費、訂閱費、入金、出金，全部記在同一條線上。</p>
          {R.length ? <p className="mut" style={{ fontSize: 14 }}>{R.length} 筆紀錄 · {companies} 間公司 · {exams} 次考試 · {payouts} 次出金</p> : null}
        </div>
      </div>
      <div className="wrap band">
        <div className="grid3">
          <Tile label="🎯 考試總和" v={exam} hint="出金 − 考試費／重置費" />
          <Tile label="🏦 券商總和" v={broker} hint="出金＋目前餘額 − 入金" />
          <Tile label="整體總盈虧" v={all} hint={`含訂閱費 ${fmtUSD(subs)} USD（${fmtTWD(subs)}）· 1 USD = 32 TWD`} />
        </div>
        {R.length > 1 ? (
          <>
            <ChartCard title="整體總盈虧曲線" sub="考試、券商、訂閱費全部加總，每個月底的累積金額"><MonthlyLine months={axisMonths} series={totalLine} /></ChartCard>
            <ChartCard title="考試與券商曲線" sub="藍線是考試、灰線是券商，兩條線都從同一個起點 US$0 開始往下累積"><MonthlyLine months={axisMonths} series={splitLine} /></ChartCard>
            <h2 style={{ fontSize: 20, margin: "30px 0 4px" }}>🎯 考試（CFD考試＋期貨考試）</h2>
            <p className="mut" style={{ fontSize: 14, margin: 0 }}>只算考試費、重置費、其他費用和 Propfirm 出金，不含券商入出金。</p>
              <ChartCard title="① 考試總盈虧曲線" sub="所有考試加總，每個月底的累積淨額"><MonthlyLine months={axisMonths} series={examLine} height={340} /></ChartCard>
              <ChartCard title="② CFD考試／期貨考試曲線" sub="CFD 和期貨分開，各自每個月的累積淨額"><MonthlyLine months={axisMonths} series={cfdFut} height={340} /></ChartCard>
            <ChartCard title="③ 每月考試花費 vs 出金" sub="紅色是當月考試費、重置費、啟用費，綠色是當月 Propfirm 出金；可以選年份或區間，也可以左右滑動"><MonthlyBars months={months} costLabel="考試花費" payoutLabel="Propfirm 出金" /></ChartCard>
            <ChartCard title="🏦 券商曲線" sub="入金、出金、目前餘額，每個月底的累積淨額"><MonthlyLine months={axisMonths} series={brokerLine} /></ChartCard>
          </>
        ) : null}
        <div className="grid2" style={{ marginTop: 18 }}>
          <AIUpload />
          <AddForm companies={companyList} />
        </div>
        <CsvImport />
        <div className="card" style={{ marginTop: 18 }}>
          <h3 style={{ fontSize: 18, marginBottom: 8 }}>資金紀錄</h3>
          <RecordTable rows={[...R].reverse()} incomeTypes={INCOME} />
        </div>
      </div>
    </main>
  );
}

function ChartCard({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="card" style={{ marginTop: 18 }}>
      <h3 style={{ fontSize: 18 }}>{title}</h3>
      <p className="mut" style={{ fontSize: 14, margin: "4px 0 10px" }}>{sub}</p>
      {children}
    </div>
  );
}

function Tile({ label, v, hint }: { label: string; v: number; hint: string }) {
  return (
    <div className="card tile">
      <small>{label}</small>
      <b className={"num " + (v < 0 ? "neg" : "pos")}>{fmtUSD(v)} <span style={{ fontSize: "0.45em", opacity: .7 }}>USD</span></b>
      <i className="num">{fmtTWD(v)}</i>
      <small>{hint}</small>
    </div>
  );
}
