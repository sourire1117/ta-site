"use client";
import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
const apply = (t: Theme) => {
  const v = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
  document.documentElement.dataset.theme = v;
};

export default function Prefs() {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => { try { setTheme((localStorage.getItem("ta-theme") as Theme) || "light"); } catch {} }, []);
  const pick = (t: Theme) => { setTheme(t); try { localStorage.setItem("ta-theme", t); } catch {} apply(t); };
  return (
    <div className="card">
      <h3 style={{ fontSize: 18, marginBottom: 4 }}>🎨 外觀</h3>
      <div className="set-row">
        <div><b>深色模式</b><small>版面不變，畫面換成黑色灰藍，晚上看盤比較不刺眼。</small></div>
        <div className="seg" role="group" aria-label="深色模式">
          {([["light", "☀️ 淺色"], ["dark", "🌙 深色"], ["system", "跟隨系統"]] as const).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={theme === k} onClick={() => pick(k)}>{l}</button>
          ))}
        </div>
      </div>
      <p className="mut" style={{ fontSize: 13, margin: "10px 0 0" }}>更多設定之後會陸續加入。</p>
    </div>
  );
}
