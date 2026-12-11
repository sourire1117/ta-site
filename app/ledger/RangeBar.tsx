"use client";
// 帳本時間範圍：全部時間、今年、去年、近 12／6 個月，或自訂從哪個月到哪個月
import { useRouter } from "next/navigation";
import { useState } from "react";

const ym = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
const back = (n: number) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (n - 1)); return ym(d); };

export default function RangeBar({ from, to, min, max }: { from: string; to: string; min: string; max: string }) {
  const router = useRouter();
  const [f, setF] = useState(from || min);
  const [t, setT] = useState(to || max);
  const y = new Date().getFullYear();
  const go = (a: string, b: string) => {
    const q = new URLSearchParams();
    if (a) q.set("from", a);
    if (b) q.set("to", b);
    setF(a || min); setT(b || max);
    router.push(q.size ? `/ledger?${q}` : "/ledger", { scroll: false });
  };
  const presets: [string, string, string][] = [
    ["全部時間", "", ""],
    ["今年", `${y}-01`, `${y}-12`],
    ["去年", `${y - 1}-01`, `${y - 1}-12`],
    ["近 12 個月", back(12), ym(new Date())],
    ["近 6 個月", back(6), ym(new Date())],
  ];
  const on = (a: string, b: string) => a === from && b === to;
  const active = { background: "var(--acc)", borderColor: "var(--acc)", color: "#fff", fontWeight: 600 };
  return (
    <div className="card range-bar" style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center", marginBottom: 16, padding: "14px 18px" }}>
      <b style={{ fontSize: 15, marginRight: 4 }}>時間範圍</b>
      {presets.map(([label, a, b]) => (
        <button key={label} type="button" className="btn sm" aria-pressed={on(a, b)} onClick={() => go(a, b)} style={on(a, b) ? active : undefined}>{label}</button>
      ))}
      <span className="range-custom" style={{ display: "flex", gap: 6, alignItems: "center", marginLeft: "auto", flexWrap: "wrap" }}>
        <span className="mut" style={{ fontSize: 14 }}>自訂</span>
        <input type="month" aria-label="從哪個月" value={f} min={min} max={max} onChange={(e) => setF(e.target.value)} style={{ width: 150, minHeight: 36 }} />
        <span className="mut">～</span>
        <input type="month" aria-label="到哪個月" value={t} min={min} max={max} onChange={(e) => setT(e.target.value)} style={{ width: 150, minHeight: 36 }} />
        <button type="button" className="btn sm pri" disabled={!f || !t || f > t} onClick={() => go(f, t)}>套用</button>
      </span>
    </div>
  );
}
