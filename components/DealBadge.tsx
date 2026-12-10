"use client";
import { useState } from "react";

// 折扣碼主視覺：大大的 % OFF ＋ code : XXX（點一下複製），沒有外框
export default function DealBadge({ code, deal, size = "md" }: { code: string; deal: string; size?: "md" | "lg" }) {
  const [ok, setOk] = useState(false);
  const m = deal.match(/^\s*([\d.\s–~\-]+%)\s*off\s*(.*)$/i);
  const pct = m ? m[1].replace(/\s+/g, "") : deal;
  const extra = m ? m[2].replace(/^[＋+]\s*/, "") : "";
  // 依最大折扣幅度換顏色：越大越熱（< 15% 藍綠、15–29% 橘粉、30–49% 紅紫、50% 以上金紅＋發光）
  const top = Math.max(0, ...(pct.match(/\d+(\.\d+)?/g) ?? []).map(Number));
  const lv = top >= 50 ? 4 : top >= 30 ? 3 : top >= 15 ? 2 : 1;
  return (
    <button type="button" className={`deal-hero ${size} lv${lv}`} onClick={() => { navigator.clipboard?.writeText(code); setOk(true); setTimeout(() => setOk(false), 1800); }} aria-label={`複製折扣碼 ${code}，${deal}`}>
      <span className="dh-pct">{pct}<em>OFF</em></span>
      {extra ? <span className="dh-extra">＋{extra}</span> : null}
      <span className="dh-code">{ok ? <b className="dh-ok">已複製 ✓</b> : <>code : <b>{code}</b></>}</span>
    </button>
  );
}
