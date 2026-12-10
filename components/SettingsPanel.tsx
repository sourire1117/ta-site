"use client";
import { useEffect, useState } from "react";
import Portal from "./Portal";
import ThemeToggle from "./ThemeToggle";
import AvatarUpload from "./AvatarUpload";
import NameForm from "@/app/account/NameForm";
import AccountActions from "@/app/account/AccountActions";
import { supabaseBrowser } from "@/lib/supabase/client";

export type Me = { name: string; avatar: string; email: string; displayName: string; googleName: string; custom: boolean; changedAt?: string };

// 設定：從右側滑出的面板，不用換頁就能改頭像、名字、深色模式、刪除資料
export default function SettingsPanel({ me, onClose }: { me: Me; onClose: () => void }) {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    supabaseBrowser().from("records").select("id", { count: "exact", head: true }).then(({ count }) => setCount(count ?? 0));
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <Portal>
      <div className="sp-back" onClick={onClose}>
        <aside className="sp" role="dialog" aria-modal="true" aria-labelledby="sp-title" onClick={(e) => e.stopPropagation()}>
          <div className="sp-head">
            <h2 id="sp-title">設定</h2>
            <button className="lm-x" aria-label="關閉" onClick={onClose}>×</button>
          </div>
          <section className="sp-sec">
            <div className="sp-me">
              <AvatarUpload current={me.avatar} name={me.name} custom={me.custom} />
            </div>
            <p className="sp-mail">{me.email}</p>
          </section>
          <section className="sp-sec">
            <NameForm current={me.displayName} google={me.googleName} changedAt={me.changedAt} />
          </section>
          <section className="sp-sec">
            <h3>外觀</h3>
            <div className="umenu-row" style={{ padding: 0 }}><span>深色模式</span><ThemeToggle compact /></div>
          </section>
          <section className="sp-sec sp-danger">
            {count === null ? <p className="mut">讀取中…</p> : <AccountActions count={count} />}
          </section>
        </aside>
      </div>
    </Portal>
  );
}
