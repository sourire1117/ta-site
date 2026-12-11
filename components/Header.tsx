import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import NavTabs from "./NavTabs";
import LoginModal from "./LoginModal";
import LoginLinks from "./LoginLinks";
import UserMenu from "./UserMenu";
import SettingsMenu from "./SettingsMenu";
import Inbox from "./Inbox";
import MobileNav from "./MobileNav";
import { avatarOf } from "@/lib/avatar";
import { latestAnnouncements, latestPayouts } from "@/lib/payouts";

export default async function Header() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const name = (user?.user_metadata?.display_name as string) || (user?.user_metadata?.full_name as string) || user?.email || "";
  const avatar = avatarOf(user);
  const trader = user ? !!(await supabase.from("verified_traders").select("user_id").eq("user_id", user.id).maybeSingle()).data : false;
  const admin = user ? (await supabase.rpc("is_site_admin")).data === true : false;
  const [payouts, news] = await Promise.all([latestPayouts(10), latestAnnouncements(10)]);
  return (
    <header className="top">
      <div className="wrap">
        <div className="brand">
          <MobileNav loggedIn={!!user} admin={admin} name={name} avatar={avatar ?? ""} payoutTimes={payouts.map((p) => p.created_at)} />
          <Link href="/" className="logo" aria-label="TA PropFirm 交易助教 首頁"><img src="/brand/ta-sign-navy.webp" alt="TA" width={70} height={38} className="logo-sign for-light" /><img src="/brand/ta-sign.webp" alt="" aria-hidden="true" width={70} height={38} className="logo-sign for-dark" /><span className="logo-txt"><small>Trading Assistant</small><em>每一次考試的潮起潮落，都將會記錄在這裡</em></span></Link>
        </div>
        <NavTabs payoutTimes={payouts.map((p) => p.created_at)} loggedIn={!!user} admin={admin} />
        <div className="userbar">
        <Inbox payouts={payouts} news={news} />
        {user ? (
          <UserMenu trader={trader} name={name} avatar={avatar ?? ""} me={{ name, avatar: avatar ?? "", email: user?.email ?? "", displayName: String(user?.user_metadata?.display_name ?? ""), googleName: String(user?.user_metadata?.full_name ?? ""), custom: !!user?.user_metadata?.custom_avatar, changedAt: (user?.user_metadata?.name_changed_at as string) || undefined }} />
        ) : (
          <><SettingsMenu /><Link href="/login" className="btn light sm login-g"><svg viewBox="0 0 48 48" width="16" height="16" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.4 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.2-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg><span className="lg-long">使用 Google </span>登入</Link><LoginModal /><LoginLinks /></>
        )}
        </div>
      </div>
    </header>
  );
}
