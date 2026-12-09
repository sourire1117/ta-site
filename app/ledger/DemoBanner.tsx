"use client";
import { askLogin } from "@/components/LoginModal";

export default function DemoBanner() {
  return (
    <div className="demo-bar">
      <div>
        <b>示範帳本</b>
        <span>以下是 TEST 假資料，讓你先看看帳本長什麼樣子；登入後就能建立自己的帳本，全部免費。</span>
      </div>
      <button type="button" className="btn pri sm" onClick={() => askLogin("/ledger")}>使用 Google 登入</button>
    </div>
  );
}
