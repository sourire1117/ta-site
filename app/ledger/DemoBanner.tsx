"use client";
import { askLogin } from "@/components/LoginModal";

export default function DemoBanner() {
  return (
    <div className="demo-bar">
      <div className="demo-bar-ic" aria-hidden="true">DEMO</div>
      <div className="demo-bar-tx">
        <b>這是示範帳本，不是你的資料</b>
        <span>下面的數字、圖表和紀錄都是 TEST 假資料，只是讓你先看看帳本長什麼樣子。登入後會換成你自己的帳本，全部免費。</span>
      </div>
      <button type="button" className="btn pri" onClick={() => askLogin("/ledger")}>使用 Google 登入</button>
    </div>
  );
}
