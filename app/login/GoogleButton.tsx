"use client";
import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function GoogleButton({ next: nextProp }: { next?: string } = {}) {
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  return (
    <>
      <label className="consent">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>我已年滿 18 歲，並閱讀、同意 <Link href="/terms" target="_blank">服務條款</Link>（含交易免責）與 <Link href="/privacy" target="_blank">隱私權政策</Link></span>
      </label>
      <div style={{ marginTop: 18 }}>
        <button
          className="gbtn"
          disabled={busy || !agree}
          style={!agree ? { opacity: 0.5, cursor: "not-allowed" } : undefined}
          onClick={async () => {
            setBusy(true);
            await supabaseBrowser().auth.signInWithOAuth({
              provider: "google",
              options: { redirectTo: `${location.origin}/auth/callback${(() => { const n = nextProp || new URLSearchParams(location.search).get("next"); return n ? `?next=${encodeURIComponent(n)}` : ""; })()}` },
            });
          }}
        >
          <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.4 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.2-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
          {busy ? "前往 Google…" : "使用 Google 繼續"}
        </button>
      </div>
      {!agree ? <p className="mut" style={{ fontSize: 13, marginTop: 8 }}>請先勾選同意，才能繼續</p> : null}
      <p className="mut" style={{ fontSize: 12, marginTop: 6 }}>使用折扣碼或推薦連結不是登入條件，相關說明見 <Link href="/affiliate" target="_blank">折扣碼說明</Link></p>
    </>
  );
}
