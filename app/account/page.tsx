import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import AccountActions from "./AccountActions";
import NameForm from "./NameForm";
import PhoneVerify from "./PhoneVerify";

export const dynamic = "force-dynamic";
export const metadata = { title: "帳戶與資料 · TA 交易助教" };

export default async function Account() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const { count } = await supabase.from("records").select("id", { count: "exact", head: true });
  const u = data.user;
  return (
    <main>
      <div className="hero"><div className="wrap"><h1>帳戶與資料</h1><p>你的資料屬於你，可以隨時刪除。</p></div></div>
      <div className="wrap band" style={{ maxWidth: 820 }}>
        <div className="card">
          <h3 style={{ fontSize: 18 }}>登入資訊</h3>
          <p style={{ margin: "6px 0 0" }}>{(u?.user_metadata?.full_name as string) || ""}　<span className="mut">{u?.email}</span></p>
          <p className="mut" style={{ fontSize: 14 }}>用 Google 登入 · 帳本共 {count ?? 0} 筆 · 詳見 <Link href="/privacy">隱私權政策</Link>、<Link href="/terms">服務條款</Link></p>
        </div>
        <NameForm current={String(u?.user_metadata?.display_name ?? "")} google={String(u?.user_metadata?.full_name ?? "")} />
        <PhoneVerify verifiedPhone={u?.phone_confirmed_at && u.phone ? "+" + u.phone.replace(/^\+/, "") : null} />
        <AccountActions count={count ?? 0} />
      </div>
    </main>
  );
}
