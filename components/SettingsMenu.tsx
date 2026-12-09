"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "./ThemeToggle";
import { Gear } from "./UserMenu";

// 沒登入時右上角的齒輪：下拉式設定
export default function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const out = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <div className="umenu" ref={ref}>
      <button type="button" className="gear" aria-label="設定" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}><Gear /></button>
      {open ? (
        <div className="umenu-pop" role="menu">
          <div className="umenu-sec">外觀</div>
          <div className="umenu-row"><span>深色模式</span><ThemeToggle compact /></div>
          <hr />
          <Link role="menuitem" href="/settings" onClick={() => setOpen(false)}>所有設定</Link>
        </div>
      ) : null}
    </div>
  );
}
