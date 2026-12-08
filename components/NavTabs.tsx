"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/ledger", "我的帳本"],
  ["/firms", "Propfirm 考試排行"],
  ["/traders", "交易員"],
  ["/forum", "論壇"],
  ["/help", "客服／合作"],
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
