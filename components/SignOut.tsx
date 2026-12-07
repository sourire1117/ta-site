"use client";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function SignOut() {
  const router = useRouter();
  return (
    <button className="btn sm" onClick={async () => { await supabaseBrowser().auth.signOut(); router.push("/"); router.refresh(); }}>
      登出
    </button>
  );
}
