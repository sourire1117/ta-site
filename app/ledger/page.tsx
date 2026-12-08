import { supabaseServer } from "@/lib/supabase/server";
import { fmtTWD, fmtUSD, INCOME, type Rec } from "@/lib/constants";
import Curve, { PALETTE, type Series } from "@/components/Curve";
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
  // 累積曲線：依日期把金額一筆一筆加上去
  const cum = (rows: Rec[]) => { let a = 0; return rows.map((r) => ({ d: r.date, v: (a += r.usd) })); };
  const isExam = (r: Rec) => r.category === "CFD考試" || r.category === "期貨考試";
  const totalSeries: Series[] = [{ name: "整體總盈虧", color: all < 0 ? "#d58a92" : "#6fb3a1", points: cum(R), bold: true }];
  const examCos = [...new Set(R.filter(isExam).map((r) => r.company))];
  const examSeries: Series[] = [
    { name: "考試總和", color: "#e2e8ef", points: cum(R.filter(isExam)), bold: true },
    ...examCos.map((c, i) => ({ name: c, color: PALETTE[i % PALETTE.length], points: cum(R.filter((r) => isExam(r) && r.company === c)) })),
  ];
  const brokers = [...new Set(R.filter((r) => r.category === "券商Live").map((r) => r.company))];
  const brokerSeries: Series[] = [
    { name: "券商總和", color: "#e2e8ef", points: cum(R.filter((r) => r.category === "券商Live")), bold: true },
    ...(brokers.length > 1 ? brokers.map((c, i) => ({ name: c, color: PALETTE[i % PALETTE.length], points: cum(R.filter((r) => r.category === "券商Live" && r.company === c)) })) : []),
  ];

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
          <Tile label="整體總盈虧" v={all} hint={`含訂閱費 ${fmtUSD(subs)} · 1 USD = 32 TWD`} />
        </div>
        {R.length > 1 ? (
          <>
            <ChartCard title="整體總盈虧曲線" sub="考試、券商、訂閱費全部加總；零線以下就是還沒回水"><Curve series={totalSeries} /></ChartCard>
            <ChartCard title="考試曲線" sub="白色粗線是考試總和，其他每條線是一家考試公司"><Curve series={examSeries} height={320} /></ChartCard>
            {brokerSeries[0].points.length ? <ChartCard title="券商曲線" sub="入金是負、出金和目前餘額是正">{<Curve series={brokerSeries} />}</ChartCard> : null}
          </>
        ) : null}
        <div className="grid2" style={{ marginTop: 18 }}>
          <AIUpload />
          <AddForm />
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
      <b className={"num " + (v < 0 ? "neg" : "pos")}>{fmtUSD(v)}</b>
      <i className="num">{fmtTWD(v)}</i>
      <small>{hint}</small>
    </div>
  );
}
