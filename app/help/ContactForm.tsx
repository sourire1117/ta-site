"use client";
import Icon from "@/components/Icon";
import { useState, useTransition } from "react";
import { sendMessage } from "./actions";
import MediaUpload, { type MediaItem } from "@/components/MediaUpload";

const KINDS = [
  ["member", "一般會員：帳本或網站使用問題"],
  ["trader", "交易員：出金證明聯繫／申請認證"],
  ["kol", "KOL：折扣碼合作"],
  ["firm", "PropFirm／券商：商務合作"],
  ["bug", "回報網站錯誤"],
] as const;

export default function ContactForm({ initialType }: { initialType: string }) {
  const [msg, setMsg] = useState("");
  const [pending, start] = useTransition();
  const [files, setFiles] = useState<MediaItem[]>([]);
  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = new FormData(form);
        start(async () => {
          const r = await sendMessage({ kind: String(f.get("kind")), email: String(f.get("email")), body: String(f.get("body")), website: String(f.get("website") || ""), files: files.map((x) => x.path) });
          setMsg(r.error ? "⚠ " + r.error : "已送出 ✓ 我們最慢 12 小時內會用 Email 回覆你，請耐心等候");
          if (!r.error) { form.reset(); setFiles([]); }
        });
      }}
    >
      <div className="note" style={{ marginTop: 0, marginBottom: 6 }}><Icon name="info" size={15} className="ic-in" />我們會在<b>最慢 12 小時內</b>用 Email 回覆，請耐心稍候。每個人同時只能有一封信在處理中，回覆結案後才能再寄下一封</div>
      <label htmlFor="kind">我是／我想詢問</label>
      <select id="kind" name="kind" defaultValue={initialType}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <label htmlFor="email">聯絡 Email</label>
      <input id="email" name="email" type="email" required placeholder="you@gmail.com" />
      <label htmlFor="body">內容</label>
      <textarea id="body" name="body" rows={6} required maxLength={2000} />
      <label>附件：截圖、儀表板、出金證明（可不放）</label>
      <MediaUpload bucket="reports" value={files} onChange={setFiles} pdf />
      {/* 防機器人：真人看不到這格 */}
      <input name="website" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: -9999 }} aria-hidden="true" />
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 12, flexWrap: "wrap" }}>
        <button className="btn pri" disabled={pending}>{pending ? "送出中…" : "送出"}</button>
        <span role="status" style={{ fontSize: 14, color: msg.startsWith("⚠") ? "var(--neg)" : "var(--mut)" }}>{msg}</span>
      </div>
    </form>
  );
}
