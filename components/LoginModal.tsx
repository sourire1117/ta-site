"use client";
import Icon from "@/components/Icon";
import { useEffect, useState } from "react";
import GoogleButton from "@/app/login/GoogleButton";

// 未登入時：點到要會員的功能就跳出這個視窗
export const askLogin = (next = "") => window.dispatchEvent(new CustomEvent("ta-login", { detail: next }));

export default function LoginModal() {
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => {
    const on = (e: Event) => setNext(String((e as CustomEvent).detail || location.pathname));
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setNext(null);
    window.addEventListener("ta-login", on); window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("ta-login", on); window.removeEventListener("keydown", esc); };
  }, []);
  if (next === null) return null;
  return (
    <div className="lm-back" onClick={() => setNext(null)}>
      <div className="lm" role="dialog" aria-modal="true" aria-labelledby="lm-t" onClick={(e) => e.stopPropagation()}>
        <button className="lm-x" aria-label="關閉" onClick={() => setNext(null)}>×</button>
        <div className="lm-lock"><Icon name="lock" size={30} /></div>
        <h2 id="lm-t">登入後即可解鎖這個功能</h2>
        <div className="free-tag">全部免費</div>
        <p className="mut">帳本記錄、PropFirm 考試整理、交易所與輔助工具、出金論壇，登入後全部都能用，<b>完全免費</b>。只用 Google 帳號，不需要密碼。</p>
        <GoogleButton next={next} />
      </div>
    </div>
  );
}
