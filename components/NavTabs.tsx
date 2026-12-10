"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { askLogin } from "./LoginModal";

const KEY = "ta-traders-seen"; // 上次看出金論壇的時間

// 第一排：帳本、交易大統整（下拉）、倉位換算、出金論壇、FAQ
const OPEN = ["/ledger", "/firms", "/brokers", "/calculator", "/help"]; // 沒登入也能看的（帳本是示範資料、PropFirm 只看排名）
const MENU: { group: string; items: [string, string, string][] }[] = [
  { group: "PropFirm 資助考試", items: [
    ["/firms", "全部 PropFirm", "依 OP～T4 分級的考試公司"],
    ["/firms?cat=期貨", "期貨考試", "Topstep、Lucid、Apex…"],
    ["/firms?cat=CFD", "CFD／外匯考試", "FTMO、The5ers、FundedNext…"],
    ["/firms?cat=加密貨幣", "加密貨幣考試", "加密貨幣資助考試"],
  ] },
  { group: "交易所與輔助工具", items: [
    ["/brokers?tag=加密貨幣", "加密貨幣交易所", "幣安、OKX、Bybit…"],
    ["/brokers?tag=券商", "外匯／期貨券商", "外匯、黃金、指數與期貨"],
    ["/brokers?tag=下單軟體", "下單軟體", "看盤與下單平台"],
    ["/brokers?tag=輔助程式", "輔助程式", "跟單、分析、紀錄工具"],
  ] },
];
const isOpen = (href: string) => OPEN.some((o) => href === o || href.startsWith(o + "?"));

export default function NavTabs({ payoutTimes = [], loggedIn = false, admin = false }: { payoutTimes?: string[]; loggedIn?: boolean; admin?: boolean }) {
  const path = usePathname();
  const [seen, setSeen] = useState<string | null>(null);
  const [drop, setDrop] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const latest = payoutTimes.reduce((a, b) => (b > a ? b : a), "");
  useEffect(() => {
    let v = "";
    try { v = localStorage.getItem(KEY) ?? ""; } catch {}
    if (path.startsWith("/traders") && latest) { v = latest; try { localStorage.setItem(KEY, latest); } catch {} }
    setSeen(v);
  }, [path, latest]);
  useEffect(() => setDrop(false), [path]);
  useEffect(() => {
    const out = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setDrop(false); };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setDrop(false);
    document.addEventListener("mousedown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", out); document.removeEventListener("keydown", esc); };
  }, []);
  const unread = seen === null ? 0 : payoutTimes.filter((t) => t > seen).length;
  const go = (href: string) => (e: React.MouseEvent) => { if (!loggedIn && !isOpen(href)) { e.preventDefault(); askLogin(href.split("?")[0]); } setDrop(false); };
  const tab = (href: string, label: string, short: string, extra?: React.ReactNode) => (
    <Link key={href} href={href} onClick={go(href)} aria-current={path.startsWith(href) ? "page" : undefined} className="tab-link">
      <span className="tl">{label}</span><span className="ts">{short}</span>{extra}
    </Link>
  );
  const inData = path.startsWith("/firms") || path.startsWith("/brokers");
  return (
    <nav className="tabs" aria-label="主選單">
      {tab("/ledger", "我的帳本", "帳本")}
      <div className="tab-drop" ref={box}>
        <button type="button" className="tab-link" aria-expanded={drop} aria-haspopup="menu" aria-current={inData ? "page" : undefined} onClick={() => setDrop(!drop)}>
          <span className="tl">交易大統整</span><span className="ts">統整</span>
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className="caret"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        {drop ? (
          <div className="mega" role="menu">
            {MENU.map((g, gi) => (
              <div key={g.group} className="mega-col">
                <div className="mega-h">{g.group}</div>
                {g.items.map(([href, label, sub], ii) => (
                  <Link key={href} role="menuitem" href={href} onClick={go(href)} className="mega-i" style={{ ["--mi" as string]: gi + ii * 2 }}>
                    <b>{label}</b><small>{sub}</small>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {tab("/calculator", "倉位換算", "倉位換算")}
      {tab("/traders", "出金論壇", "出金論壇", href_badge(unread))}
      {admin ? tab("/admin", "管理員", "管理") : null}
    </nav>
  );
}

function href_badge(n: number) {
  return n ? <span className="badge" aria-label={`${n} 則新出金`}>{n > 99 ? "99+" : n}</span> : null;
}
