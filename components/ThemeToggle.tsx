"use client";
import { useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";
export const applyTheme = (t: Theme) => {
  const v = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
  document.documentElement.dataset.theme = v;
};

// 淺色／深色／跟隨系統：設定頁、右上角下拉選單共用
export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => { try { setTheme((localStorage.getItem("ta-theme") as Theme) || "light"); } catch {} }, []);
  const pick = (t: Theme) => { setTheme(t); try { localStorage.setItem("ta-theme", t); } catch {} applyTheme(t); };
  return (
    <div className={"seg" + (compact ? " seg-sm" : "")} role="group" aria-label="深色模式" onClick={(e) => e.stopPropagation()}>
      {([["light", "淺色"], ["dark", "深色"], ["system", compact ? "系統" : "跟隨系統"]] as const).map(([k, l]) => (
        <button key={k} type="button" aria-pressed={theme === k} onClick={() => pick(k)}>{l}</button>
      ))}
    </div>
  );
}
