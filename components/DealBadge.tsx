"use client";
import { useState } from "react";

// 折扣碼主視覺：大大的 % OFF ＋ code : XXX（點一下複製），沒有外框
export default function DealBadge({ code, deal, size = "md" }: { code: string; deal: string; size?: "md" | "lg" }) {
  const [ok, setOk] = useState(false);
  const m = deal.match(/^\s*([\d.\s–~\-]+%)\s*off\s*(.*)$/i);
  const pct = m ? m[1].replace(/\s+/g, "") : deal;
  const extra = m ? m[2].replace(/^[＋+]\s*/, "") : "";
  return (
    <button type="button" className={`deal-hero ${size}`} onClick={() => { navigator.clipboard?.writeText(code); setOk(true); setTimeout(() => setOk(false), 1800); }} aria-label={`複製折扣碼 ${code}，${deal}`}>
      <span className="dh-pct">{pct}<em>OFF</em></span>
      {extra ? <span className="dh-extra">＋{extra}</span> : null}
      <span className="dh-code">{ok ? <b className="dh-ok">已複製 ✓</b> : <>code : <b>{code}</b></>}</span>
    </button>
  );
}
