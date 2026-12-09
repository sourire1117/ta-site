"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "ta-traders-seen"; // 上次看出金論壇的時間

const TABS = [
  ["/ledger", "我的帳本"],
  ["/firms", "PropFirm 資助考試整理"],
  ["/brokers", "交易所與輔助工具"],
  ["/calculator", "口數換算"],
  ["/traders", "出金論壇"],
  ["/help", "Support & FAQ"],
];

export default function NavTabs({ payoutTimes = [] }: { payoutTimes?: string[] }) {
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
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined} className="tab-link">
          {label}
          {href === "/traders" && unread ? <span className="badge" aria-label={`${unread} 則新出金`}>{unread > 99 ? "99+" : unread}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
