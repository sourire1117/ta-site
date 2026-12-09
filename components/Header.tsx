import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import NavTabs from "./NavTabs";
import SignOut from "./SignOut";
import Inbox from "./Inbox";
import Greeting from "./Greeting";
import { avatarOf } from "@/lib/avatar";
import PayoutTicker from "./PayoutTicker";
import { latestAnnouncements, latestPayouts } from "@/lib/payouts";

export default async function Header() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const name = (user?.user_metadata?.display_name as string) || (user?.user_metadata?.full_name as string) || user?.email || "";
  const avatar = avatarOf(user);
  const [payouts, news] = await Promise.all([latestPayouts(10), latestAnnouncements(10)]);
  return (
    <header className="top">
      <div className="wrap">
        <div className="brand">
          <Link href="/" className="logo" aria-label="TA 交易助教 首頁"><img src="/brand/ta-logo-2026.webp" alt="TA" width={58} height={38} /><span className="logo-txt"><small>Trading Assistant</small><em>你的交易考試助教</em></span></Link>
          {user ? <Greeting name={name.includes("@") ? name.split("@")[0] : name} /> : null}
        </div>
        <NavTabs payoutTimes={payouts.map((p) => p.created_at)} />
        <div className="userbar">
        <Inbox payouts={payouts} news={news} />
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14 }}>
            {avatar ? <img src={avatar} alt="" width={32} height={32} style={{ borderRadius: "50%" }} referrerPolicy="no-referrer" /> : null}
            <Link href="/account" style={{ color: "var(--ink)", textDecoration: "none" }} title="帳戶與資料">{name}</Link>
            <SignOut />
          </div>
        ) : (
          <Link href="/login" className="btn light sm">用 Google 登入</Link>
        )}
        </div>
      </div>
      <PayoutTicker items={payouts} />
    </header>
  );
}
