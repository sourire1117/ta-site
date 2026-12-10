"use client";
// 帳本頂部的交易心理學小語：每次進來隨機一句，中文配英文
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

// [英文, 中文, 出處]：名人的句子附上出處；沒出處的是交易圈常見的格言
const QUOTES: [string, string, string?][] = [
  ["Don't focus on making money; focus on protecting what you have.", "別只想著賺錢，先保護好手上的。", "保羅・都鐸・瓊斯 Paul Tudor Jones"],
  ["Rule No. 1: Never lose money. Rule No. 2: Never forget rule No. 1.", "第一條，不要賠錢；第二條，別忘了第一條。", "華倫・巴菲特 Warren Buffett"],
  ["The elements of good trading are cutting losses, cutting losses, and cutting losses.", "好交易的三個要素：停損、停損、還是停損。", "艾德・斯科塔 Ed Seykota"],
  ["It's not whether you're right or wrong, but how much you make when right and lose when wrong.", "重點不是對錯，而是對時賺多少、錯時賠多少。", "喬治・索羅斯 George Soros"],
  ["The cotton showed me a loss and I kept it. The wheat showed me a profit and I sold it.", "虧錢的棉花抱著不放，賺錢的小麥卻早早賣掉。", "傑西・李佛摩 Jesse Livermore《股票作手回憶錄》"],
  ["It never was my thinking that made the big money for me. It always was my sitting.", "讓我賺大錢的不是想法，而是坐得住。", "傑西・李佛摩 Jesse Livermore《股票作手回憶錄》"],
  ["If you lose all your chips, you can't bet.", "籌碼輸光了，就再也沒有下注的機會。", "賴瑞・海特 Larry Hite"],
  ["Every trade has an uncertain outcome.", "每一筆交易的結果，都是不確定的。", "馬克・道格拉斯 Mark Douglas《交易心理分析》"],
  ["Plan the trade, trade the plan.", "計畫你的交易，交易你的計畫。"],
  ["The market is never wrong — opinions often are.", "市場不會錯，錯的常是我們的看法。"],
  ["No position is also a position.", "空手，也是一種部位。"],
  ["Discipline beats talent.", "紀律，勝過天分。"],
  ["One trade doesn't define you.", "一筆交易，定義不了你。"],
  ["Process over outcome.", "看重過程，而不是單次結果。"],
  ["Revenge trading is the fastest way to zero.", "報復性交易，是歸零最快的路。"],
];

// 放在每一頁標題區（.hero）的最下方；沒有標題區的頁面就留在頁首下方
export default function MindsetQuote() {
  const path = usePathname();
  const [q, setQ] = useState<[string, string, string?] | null>(null);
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
  if (!ready || path.startsWith("/login")) return null;
  const fig = (
    <figure className="mindset" aria-live="polite" style={{ minHeight: 58 }}>
      {q ? (
        <>
          <blockquote>“{q[0]}”</blockquote>
          <figcaption>{q[1]}</figcaption>
          {q[2] ? <div className="mindset-by">— {q[2]}</div> : null}
        </>
      ) : null}
    </figure>
  );
  return slot ? createPortal(fig, slot) : <div className="mindset-bar">{fig}</div>;
}
