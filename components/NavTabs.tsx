"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/ledger", "我的帳本"],
  ["/firms", "PropFirm 資助考試整理"],
  ["/brokers", "交易所與輔助工具"],
  ["/calculator", "口數換算"],
  ["/traders", "出金論壇"],
  ["/help", "Support & FAQ"],
];

export default function NavTabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="主選單">
      {TABS.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}
