"use client";
// 品牌下方的問候語：用戶名字＋依時間與隨機變化的一句問候（交易、生活都有）
import { useEffect, useState } from "react";
import Frog, { type FrogMood } from "./Frog";

const LINES = [
  "最近過得好嗎？",
  "今天交易還順利嗎？📈",
  "照計畫交易，穩穩來 📋",
  "記得設好停損再進場 🛡️",
  "休息也是交易的一部分 ☕",
  "旅途愉快嗎？✈️",
  "今天有喝水嗎？💧",
  "考試加油，我們幫你記帳 💪",
  "離下一次出金又更近了 💸",
  "累了就先關掉圖表吧 🌙",
  "願你今天手感很好 🍀",
  "別忘了替自己的努力喝采 🎉",
];

function timeHello(h: number) {
  if (h < 5) return "夜深了";
  if (h < 11) return "早安";
  if (h < 14) return "午安";
  if (h < 18) return "下午好";
  return "晚安";
}

export default function Greeting({ name }: { name: string }) {
  const [text, setText] = useState("");
  const [mood, setMood] = useState<FrogMood>("wave");
  useEffect(() => {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Taipei" }));
    const h = now.getHours(), d = now.getDay();
    const extra = [...LINES];
    if (d === 1) extra.push("新的一週，穩穩開始 🌱");
    if (d === 5) extra.push("週五了，數據行情小心喔 ⚠️");
    if (d === 0 || d === 6) extra.push("週末好好放鬆一下 🏖️");
    if (h >= 21 || h < 2) extra.push("美盤時段，專注但別硬撐 🌃");
    let last = -1;
    try { last = Number(sessionStorage.getItem("ta-greet") ?? -1); } catch {}
    let i = Math.floor(Math.random() * extra.length);
    if (i === last) i = (i + 1) % extra.length;
    try { sessionStorage.setItem("ta-greet", String(i)); } catch {}
    const first = name.split(/\s+/).join("");
    setMood(h < 5 || h >= 23 ? "sleep" : h < 11 ? "coffee" : d === 5 || d === 6 ? "cheer" : "wave");
    setText(`${timeHello(h)}，${first}！${Math.random() < 0.35 ? "歡迎回來" : extra[i]}`);
  }, [name]);
  if (!text) return <div className="greet" aria-hidden="true" />;
  return (
    <div className="greet">
      <Frog mood={mood} size={34} />
      <span>{text}</span>
    </div>
  );
}
