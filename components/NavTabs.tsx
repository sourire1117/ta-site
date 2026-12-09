"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { askLogin } from "./LoginModal";

const KEY = "ta-traders-seen"; // 上次看出金論壇的時間

const TABS = [
  ["/ledger", "我的帳本", "帳本"],
  ["/firms", "PropFirm 資助考試整理", "PropFirm"],
  ["/brokers", "交易所與輔助工具", "交易所"],
  ["/calculator", "倉位換算", "倉位換算"],
  ["/traders", "出金論壇", "出金論壇"],
  ["/help", "FAQ", "FAQ"],
];

const OPEN = ["/ledger", "/firms", "/calculator", "/help"]; // 沒登入也能看的分頁（帳本是示範資料、PropFirm 只看排名）

export default function NavTabs({ payoutTimes = [], loggedIn = false }: { payoutTimes?: string[]; loggedIn?: boolean }) {
  const path = usePathname();
  const [seen, setSeen] = useState<string | null>(null);
  const latest = payoutTimes.reduce((a, b) => (b > a ? b : a), "");
  useEffect(() => {
    let v = "";
    try { v = localStorage.getItem(KEY) ?? ""; } catch {}
    // 進到出金論壇就算看過
    if (path.startsWith("/traders") && latest) { v = latest; try { localStorage.setItem(KEY, latest); } catch {} }
    setSeen(v);
  }, [path, latest]);
  const unread = seen === null ? 0 : payoutTimes.filter((t) => t > seen).length;
  return (
    <nav className="tabs" aria-label="主選單">
      {TABS.map(([href, label, short]) => (
        <Link key={href} href={!loggedIn && !OPEN.includes(href) ? `/login?next=${href}` : href} aria-current={path.startsWith(href) ? "page" : undefined} className="tab-link" onClick={!loggedIn && !OPEN.includes(href) ? (e) => { e.preventDefault(); askLogin(href); } : undefined} title={!loggedIn && !OPEN.includes(href) ? "登入後即可查看" : undefined}>
          <span className="tl">{label}</span><span className="ts">{short}</span>
          {href === "/traders" && unread ? <span className="badge" aria-label={`${unread} 則新出金`}>{unread > 99 ? "99+" : unread}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
