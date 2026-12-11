import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import AccountActions from "./AccountActions";
import NameForm from "./NameForm";
import AvatarUpload from "@/components/AvatarUpload";
import { avatarOf } from "@/lib/avatar";

export const dynamic = "force-dynamic";
export const metadata = pageMeta("/account", "帳戶與資料", "管理你的 TA 帳戶、帳本資料與個人資料", { noindex: true });

export default async function Account() {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const { count } = await supabase.from("records").select("id", { count: "exact", head: true });
  const u = data.user;
  return (
    <main>
      <div className="hero"><div className="wrap"><h1>帳戶與資料</h1><p>你的資料屬於你，可以隨時刪除</p></div></div>
      <div className="wrap band" style={{ maxWidth: 820 }}>
        <div className="card">
          <h3 style={{ fontSize: 18 }}>登入資訊</h3>
          <p style={{ margin: "6px 0 0" }}>{(u?.user_metadata?.full_name as string) || ""}　<span className="mut">{u?.email}</span></p>
          <p className="mut" style={{ fontSize: 14 }}>用 Google 登入 · 帳本共 {count ?? 0} 筆 · 詳見 <Link href="/privacy">隱私權政策</Link>、<Link href="/terms">服務條款</Link></p>
        </div>
        <div className="card">
          <h3 style={{ fontSize: 18, marginBottom: 10 }}>頭像</h3>
          <AvatarUpload current={avatarOf(u)} name={String(u?.user_metadata?.display_name || u?.user_metadata?.full_name || "")} custom={!!u?.user_metadata?.custom_avatar} />
          <p className="mut" style={{ fontSize: 13, margin: "10px 0 0" }}>會顯示在頁首與出金論壇。支援 JPG、PNG、WebP，會自動裁成正方形</p>
        </div>
        <NameForm current={String(u?.user_metadata?.display_name ?? "")} google={String(u?.user_metadata?.full_name ?? "")} changedAt={(u?.user_metadata?.name_changed_at as string) || undefined} />
        <AccountActions count={count ?? 0} />
      </div>
    </main>
  );
}
