"use client";
// 帳本頂部的交易心理學小語：每次進來隨機一句，中文配英文
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

const QUOTES: [string, string][] = [
  ["React, don't predict.", "專注反應，不要預測。"],
  ["Plan the trade, trade the plan.", "計畫你的交易，交易你的計畫。"],
  ["Cut your losses short, let your profits run.", "截斷虧損，讓利潤奔跑。"],
  ["The market is never wrong — opinions often are.", "市場不會錯，錯的常是我們的看法。"],
  ["Protect your capital first.", "先保住本金，再談獲利。"],
  ["No position is also a position.", "空手，也是一種部位。"],
  ["Discipline beats talent.", "紀律，勝過天分。"],
  ["One trade doesn't define you.", "一筆交易，定義不了你。"],
  ["Patience is a position.", "耐心等待，本身就是一種操作。"],
  ["Process over outcome.", "看重過程，而不是單次結果。"],
  ["Revenge trading is the fastest way to zero.", "報復性交易，是歸零最快的路。"],
];

// 放在每一頁標題區（.hero）的最下方；沒有標題區的頁面就留在頁首下方
export default function MindsetQuote() {
  const path = usePathname();
  const [q, setQ] = useState<[string, string] | null>(null);
  const [slot, setSlot] = useState<Element | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setSlot(document.querySelector("main .hero .wrap"));
    setReady(true);
  }, [path]);
  useEffect(() => {
    // 跟上一次不一樣
    let last = -1;
    try { last = Number(sessionStorage.getItem("ta-quote") ?? -1); } catch {}
    let i = Math.floor(Math.random() * QUOTES.length);
    if (i === last) i = (i + 1) % QUOTES.length;
    try { sessionStorage.setItem("ta-quote", String(i)); } catch {}
    setQ(QUOTES[i]);
  }, [path]);
  if (!ready) return null;
  const fig = (
    <figure className="mindset" aria-live="polite" style={{ minHeight: 58 }}>
      {q ? (
        <>
          <blockquote>“{q[0]}”</blockquote>
          <figcaption>{q[1]}</figcaption>
        </>
      ) : null}
    </figure>
  );
  return slot ? createPortal(fig, slot) : <div className="mindset-bar">{fig}</div>;
}
