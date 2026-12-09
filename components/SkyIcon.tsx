"use client";
// 依台北時間顯示的小貼圖：白天＝日出、晚上＝日落（純 SVG）
import { useEffect, useState } from "react";

export const isDayTaipei = () => {
  const h = Number(new Date().toLocaleString("en-US", { timeZone: "Asia/Taipei", hour: "numeric", hour12: false })) % 24;
  return h >= 6 && h < 18;
};

export function Sky({ day, size = 30 }: { day: boolean; size?: number }) {
  const id = day ? "sky-d" : "sky-n";
  return (
    <svg className={`sky ${day ? "sky-day" : "sky-night"}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          {day ? (<><stop offset="0" stopColor="#bfe3ff" /><stop offset="1" stopColor="#fff1d6" /></>) : (<><stop offset="0" stopColor="#5b6fb8" /><stop offset=".6" stopColor="#f59e8b" /><stop offset="1" stopColor="#ffd39a" /></>)}
        </linearGradient>
        <clipPath id={`${id}-c`}><rect x="0" y="0" width="64" height="44" /></clipPath>
      </defs>
      <circle cx="32" cy="32" r="31" fill={`url(#${id})`} />
      <g clipPath={`url(#${id}-c)`}>
        <g className="sky-sun">
          {day ? <g stroke="#ffb547" strokeWidth="3" strokeLinecap="round">{[0, 30, 60, 90, 120, 150, 180].map((a) => <line key={a} x1={32 + Math.cos((Math.PI * (180 + a)) / 180) * 17} y1={44 + Math.sin((Math.PI * (180 + a)) / 180) * 17} x2={32 + Math.cos((Math.PI * (180 + a)) / 180) * 23} y2={44 + Math.sin((Math.PI * (180 + a)) / 180) * 23} />)}</g> : null}
          <circle cx="32" cy="44" r="12" fill={day ? "#ffc94a" : "#ff8a5c"} />
        </g>
      </g>
      {!day ? <><circle cx="16" cy="16" r="1.4" fill="#fff" /><circle cx="46" cy="12" r="1.1" fill="#fff" /><circle cx="52" cy="22" r="0.9" fill="#fff" /></> : <path d="M14 20 q4-5 9 0 q3-3 6 0 z" fill="#fff" opacity=".9" />}
      <path d="M2 44 H62 A31 31 0 0 1 2 44 Z" fill={day ? "#7cc6a4" : "#3e4f8a"} />
      <path d="M10 50 H54 M18 56 H46" stroke={day ? "#a9dcc4" : "#6c7fc0"} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// 不知道時間前先不畫，避免伺服器與瀏覽器時間不同
export default function SkyIcon({ size = 30 }: { size?: number }) {
  const [day, setDay] = useState<boolean | null>(null);
  useEffect(() => setDay(isDayTaipei()), []);
  if (day === null) return <span style={{ display: "inline-block", width: size, height: size }} />;
  return <Sky day={day} size={size} />;
}
