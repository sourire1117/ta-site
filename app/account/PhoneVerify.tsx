"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

// 手機認證：綁定手機號碼並用簡訊驗證碼確認（出金論壇留言、發文需要）
const toE164 = (raw: string) => {
  const d = raw.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return d;
  if (/^09\d{8}$/.test(d)) return "+886" + d.slice(1); // 台灣手機 09xx
  return d ? "+" + d : "";
};
const mask = (p: string) => p.replace(/^(\+\d{3})\d+(\d{3})$/, "$1 ••• ••$2");

export default function PhoneVerify({ verifiedPhone }: { verifiedPhone: string | null }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState("");
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const p = toE164(phone);
    if (!/^\+\d{8,15}$/.test(p)) return setMsg("手機號碼格式不對，台灣手機請輸入 09 開頭的 10 碼");
    setBusy(true); setMsg("");
    const { error } = await supabaseBrowser().auth.updateUser({ phone: p });
    setBusy(false);
    if (error) {
      const m = error.message.toLowerCase();
      return setMsg(m.includes("provider") || m.includes("disabled") ? "手機認證還在準備中，開放後會在收件夾通知你" : m.includes("already") ? "這支手機已經綁定其他帳號" : m.includes("rate") ? "傳送太頻繁，請稍後再試" : "簡訊傳送失敗，請確認號碼後再試");
    }
    setSent(p);
    setMsg("驗證碼已傳到你的手機，10 分鐘內有效");
  };
  const verify = async () => {
    if (!/^\d{6}$/.test(code.trim())) return setMsg("請輸入 6 位數驗證碼");
    setBusy(true); setMsg("");
    const { error } = await supabaseBrowser().auth.verifyOtp({ phone: sent, token: code.trim(), type: "phone_change" });
    setBusy(false);
    if (error) return setMsg("驗證碼錯誤或已過期，請重新傳送");
    setMsg("✔ 手機認證完成");
    router.refresh();
  };

  return (
    <div className="card" id="phone" style={{ scrollMarginTop: 140 }}>
      <h3 style={{ fontSize: 18 }}>📱 手機認證</h3>
      {verifiedPhone ? (
        <p style={{ margin: "6px 0 0" }}><span className="ok-pill">✔ 已認證</span> <span className="mut">{mask(verifiedPhone)}</span></p>
      ) : (
        <>
          <p className="mut" style={{ fontSize: 14, margin: "6px 0 12px" }}>為了防止洗版，出金論壇的留言與發文需要先完成手機認證。號碼只用來驗證，不會公開，也不會拿來行銷。</p>
          {!sent ? (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <input inputMode="tel" autoComplete="tel" placeholder="0912345678" value={phone} onChange={(e) => setPhone(e.target.value)} style={{ maxWidth: 240 }} aria-label="手機號碼" />
              <button type="button" className="btn pri" disabled={busy || !phone.trim()} onClick={send}>{busy ? "傳送中…" : "傳送驗證碼"}</button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6 位數驗證碼" value={code} onChange={(e) => setCode(e.target.value)} style={{ maxWidth: 180 }} aria-label="簡訊驗證碼" />
              <button type="button" className="btn pri" disabled={busy} onClick={verify}>{busy ? "驗證中…" : "確認"}</button>
              <button type="button" className="link-btn" onClick={() => { setSent(""); setCode(""); setMsg(""); }}>換號碼／重新傳送</button>
            </div>
          )}
        </>
      )}
      {msg ? <p role="status" style={{ margin: "10px 0 0", fontSize: 14, color: msg.startsWith("✔") || msg.startsWith("驗證碼已") ? "var(--pos)" : "var(--neg)" }}>{msg}</p> : null}
    </div>
  );
}
