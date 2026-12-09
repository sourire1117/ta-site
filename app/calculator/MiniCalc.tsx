"use client";
import Icon from "@/components/Icon";
// 小算盤：一般四則運算，換算時順手算一下（只接受數字與 + − × ÷ ( ) .）
import { useState } from "react";

const KEYS = ["C", "(", ")", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];

function evaluate(expr: string): string {
  const js = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!/^[\d+\-*/().\s]*$/.test(js) || !js.trim()) return "";
  try {
    const v = Function(`"use strict";return (${js})`)() as number; // 已確認只有數字與運算符號
    if (!Number.isFinite(v)) return "錯誤";
    return String(Math.round(v * 1e8) / 1e8);
  } catch {
    return "";
  }
}

export default function MiniCalc() {
  const [expr, setExpr] = useState("");
  const [done, setDone] = useState(false);
  const preview = evaluate(expr);
  const press = (k: string) => {
    if (k === "C") { setExpr(""); setDone(false); return; }
    if (k === "⌫") { setExpr((e) => e.slice(0, -1)); setDone(false); return; }
    if (k === "=") { if (preview && preview !== "錯誤") { setExpr(preview); setDone(true); } return; }
    setExpr((e) => (done && /[\d.]/.test(k) ? k : e + k).slice(0, 40));
    setDone(false);
  };
  return (
    <aside className="card mini-calc" aria-label="小算盤">
      <h3><Icon name="calc" size={18} className="ic-in" />小算盤</h3>
      <div className="mc-screen">
        <div className="mc-expr">{expr || "0"}</div>
        <div className="mc-res">{preview && !done ? `= ${preview}` : " "}</div>
      </div>
      <div className="mc-keys">
        {KEYS.map((k) => (
          <button key={k} type="button" onClick={() => press(k)} className={"mc-k" + (/[÷×−+=]/.test(k) ? " op" : k === "C" ? " clr" : "") + (k === "=" ? " eq" : "")} aria-label={k === "⌫" ? "刪除" : k === "C" ? "清除" : k}>{k}</button>
        ))}
      </div>
    </aside>
  );
}
