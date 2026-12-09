import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import NavTabs from "./NavTabs";
import LoginModal from "./LoginModal";
import LoginLinks from "./LoginLinks";
import UserMenu, { Gear } from "./UserMenu";
import Inbox from "./Inbox";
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
          <Link href="/" className="logo" aria-label="TA PropFirm 交易助教 首頁"><img src="/brand/ta-logo-2026.webp" alt="TA" width={58} height={38} /><span className="logo-txt"><small>Trading Assistant</small><em>華語區最優秀統整平台</em></span></Link>
        </div>
        <NavTabs payoutTimes={payouts.map((p) => p.created_at)} loggedIn={!!user} />
        <div className="userbar">
        <Inbox payouts={payouts} news={news} />
        {user ? (
          <UserMenu name={name} avatar={avatar ?? ""} />
        ) : (
          <><Link href="/settings" className="gear" aria-label="設定" title="設定"><Gear /></Link><Link href="/login" className="btn light sm login-free">免費登入<span className="free-dot">FREE</span></Link><LoginModal /><LoginLinks /></>
        )}
        </div>
      </div>
      <PayoutTicker items={payouts} />
    </header>
  );
}
