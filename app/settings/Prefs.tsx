"use client";
import ThemeToggle from "@/components/ThemeToggle";

export default function Prefs() {
  return (
    <div className="card">
      <h3 style={{ fontSize: 18, marginBottom: 4 }}>外觀</h3>
      <div className="set-row">
        <div><b>深色模式</b><small>版面不變，畫面換成黑色灰藍，晚上看盤比較不刺眼。</small></div>
        <ThemeToggle />
      </div>
      <p className="mut" style={{ fontSize: 13, margin: "10px 0 0" }}>更多設定之後會陸續加入。</p>
    </div>
  );
}
