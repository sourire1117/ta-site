"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import ThemeToggle from "./ThemeToggle";
import SettingsPanel, { type Me } from "./SettingsPanel";
import IntroPanel from "./IntroPanel";

export const Gear = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
);

// 右上角：頭像＋名字＋齒輪，點開是 帳戶／設定／登出
export default function UserMenu({ name, avatar, me, trader = false }: { name: string; avatar: string; me: Me; trader?: boolean }) {
  const [intro, setIntro] = useState(false);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  useEffect(() => {
    const out = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <div className="umenu" ref={ref}>
      <button type="button" className="umenu-btn" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}>
        {avatar ? <img src={avatar} alt="" width={30} height={30} referrerPolicy="no-referrer" /> : <span className="umenu-ph">{name.slice(0, 1)}</span>}
        <span className="umenu-name">{name}</span>
        <Gear size={17} />
      </button>
      {open ? (
        <div className="umenu-pop" role="menu" onClick={() => setOpen(false)}>
          <div className="umenu-who"><b>{name}</b></div>
          <button role="menuitem" type="button" className="umenu-item" onClick={() => setPanel(true)}>帳戶與設定</button>
          {trader ? <button role="menuitem" type="button" className="umenu-item" onClick={() => setIntro(true)}>編輯自我介紹</button> : null}
          <hr />
          <div className="umenu-sec">設定</div>
          <div className="umenu-row"><span>深色模式</span><ThemeToggle compact /></div>
          <hr />
          <button role="menuitem" type="button" className="umenu-out" onClick={async () => { await supabaseBrowser().auth.signOut(); router.push("/"); router.refresh(); }}>登出</button>
        </div>
      ) : null}
      {panel ? <SettingsPanel me={me} onClose={() => setPanel(false)} /> : null}
      {intro ? <IntroPanel onClose={() => setIntro(false)} /> : null}
    </div>
  );
}
