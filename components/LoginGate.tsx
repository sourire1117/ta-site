"use client";
import { askLogin } from "./LoginModal";

// 示範帳本上的功能區：整塊灰掉，點了跳登入視窗
export default function LoginGate({ children, label = "登入後即可解鎖" }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="gate" onClickCapture={(e) => { e.preventDefault(); e.stopPropagation(); askLogin("/ledger"); }}>
      <div className="gate-in" aria-hidden="true" inert>{children}</div>
      <button type="button" className="gate-cta">🔒 {label} <span className="free-tag sm">全部免費</span></button>
    </div>
  );
}
