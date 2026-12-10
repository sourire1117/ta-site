// 帳本頂部的問候：依台北時間挑一句，每次進來不一樣
const ANY = [
  "又見面啦 ~ {n}",
  "{n}，今天過得好嗎？",
  "{n}，最近交易狀態怎麼樣？",
  "歡迎回來，{n}",
  "{n}，今天也照計畫交易吧",
  "{n}，停損設好了嗎？",
  "嗨 {n}，記帳時間到",
  "{n}，先保本，再求賺",
];
const MORNING = ["早安，{n}", "{n}，早餐吃了嗎？", "早安 {n}，今天的計畫寫好了嗎？"];
const NOON = ["午安，{n}", "{n}，午盤休息一下"];
const EVENING = ["晚安，{n}", "{n}，今天收盤了嗎？", "{n}，美盤要開了，別忘了停損"];
const LATE = ["{n}，這麼晚還在看盤？", "夜深了 {n}，早點休息", "{n}，熬夜不如早點睡"];

export function greeting(name: string, now = new Date()) {
  const h = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Taipei", hour: "numeric", hourCycle: "h23" }).format(now));
  const extra = h < 5 ? LATE : h < 11 ? MORNING : h < 14 ? NOON : h < 18 ? [] : h < 23 ? EVENING : LATE;
  const list = [...ANY, ...extra];
  return list[Math.floor(Math.random() * list.length)].replace("{n}", name);
}
