"use client";
import { useEffect } from "react";
import { askLogin } from "./LoginModal";

// 任何 data-login 按鈕都會跳登入視窗（給伺服器元件用）
export default function LoginLinks() {
  useEffect(() => {
    const on = (e: MouseEvent) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-login]"); if (b) { e.preventDefault(); askLogin(b.dataset.login); } };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  return null;
}
