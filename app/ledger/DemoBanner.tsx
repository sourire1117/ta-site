"use client";
import { askLogin } from "@/components/LoginModal";

export default function DemoBanner() {
  return (
    <div className="demo-note">
      👀 你正在看 <b>TEST 示範帳本</b>，裡面全是假資料，只是讓你看看帳本長什麼樣子。
      <button type="button" className="btn pri sm" onClick={() => askLogin("/ledger")}>免費登入，開始記自己的帳</button>
      <span className="free-tag sm">全部免費</span>
    </div>
  );
}
