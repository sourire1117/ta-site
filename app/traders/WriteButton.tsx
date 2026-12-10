"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon";
import Portal from "@/components/Portal";
import PostForm from "./new/PostForm";

type P = { id: number; firm: string; amount_usd: number; payout_date: string; used: boolean };

// 書寫論壇：在目前頁面跳出一個框框寫文章，不換頁
export default function WriteButton({ name, payouts, className = "btn sm write-btn", label = "書寫論壇" }: { name: string; payouts: P[]; className?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-haspopup="dialog"><Icon name="pen" size={14} className="ic-in" />{label}</button>
      {open ? (
        <Portal><div className="lm-back" onClick={() => setOpen(false)}>
          <div className="tp write-modal" role="dialog" aria-modal="true" aria-labelledby="wm-title" onClick={(e) => e.stopPropagation()}>
            <button className="lm-x" aria-label="關閉" onClick={() => setOpen(false)}>×</button>
            <h2 id="wm-title" style={{ fontSize: 20, margin: "0 0 4px" }}>書寫論壇</h2>
            <div className="wm-stats">
              <div><b>{payouts.length}</b><span>認證出金</span></div>
              <div><b>{payouts.length}</b><span>可發文章</span></div>
              <div><b>{payouts.filter((p) => p.used).length}</b><span>已發表</span></div>
              <div className={payouts.some((p) => !p.used) ? "ok" : ""}><b>{payouts.filter((p) => !p.used).length}</b><span>還能寫</span></div>
            </div>
            <p className="mut" style={{ fontSize: 13, margin: "0 0 14px" }}>每一筆 TA 認證出金可以寫一篇：怎麼過關、遇到什麼規則、多久到帳，都會記錄在這裡</p>
            <PostForm bare name={name} payouts={payouts} initial={{ kind: "post", title: "", body: "" }} onCancel={() => setOpen(false)} />
          </div>
        </div></Portal>
      ) : null}
    </>
  );
}
