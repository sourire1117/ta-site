"use client";
import Icon from "@/components/Icon";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePost } from "../actions";
import MediaUpload, { type MediaItem } from "@/components/MediaUpload";

type Init = { id?: number; kind: "intro" | "post"; title: string; summary?: string; body: string; media?: MediaItem[] };

const INTRO_HINT = "例如：\n・交易幾年、主要做什麼商品（黃金、NQ、外匯…）\n・考過哪些 PropFirm、出金幾次\n・你的交易風格與風控習慣\n・想對新手說的話\n・聯絡方式（Discord、IG，可不填）";
const POST_HINT = "例如：這次在哪家出金、花了多久過關、遇到什麼規則、到帳時間與方式……";

type P = { id: number; firm: string; amount_usd: number; payout_date: string; used: boolean };
const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");

export default function PostForm({ name, initial, payouts = [], onCancel, bare = false }: { name: string; hasIntro?: boolean; initial: Init; payouts?: P[]; onCancel?: () => void; bare?: boolean }) {
  const free = payouts.filter((p) => !p.used);
  const [payoutId, setPayoutId] = useState<number | undefined>(free[0]?.id);
  const blocked = !initial.id && !free.length;
  const router = useRouter();
  const kind = initial.kind;
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [summary, setSummary] = useState(initial.summary ?? "");
  const [media, setMedia] = useState<MediaItem[]>(initial.media ?? []);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const editing = !!initial.id;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    start(async () => {
      const r = await savePost({ id: initial.id, kind, title, summary, body, payoutId, media });
      if ("error" in r && r.error) return setErr(r.error);
      if ("id" in r && r.id) router.push(`/traders/post/${r.id}`);
    });
  };
  return (
    <form className={bare ? "" : "card"} onSubmit={submit} style={{ display: "grid", gap: 14 }}>
      <div className="mut" style={{ fontSize: 14 }}>以 <b style={{ color: "var(--ink)" }}>{name}</b> <span className="ok-pill">✔ TA 已認證</span> 的身分發文</div>
      {!editing ? (
        free.length ? (
          <fieldset className="pf-field">
            <legend>這篇要寫哪一筆出金？</legend>
            <p className="mut" style={{ margin: "0 0 8px", fontSize: 13 }}>每一筆 TA 認證出金可以發一篇文章</p>
            <div className="chips">
              {payouts.map((p) => (
                <button key={p.id} type="button" disabled={p.used} className={"chip" + (payoutId === p.id ? " on" : "")} aria-pressed={payoutId === p.id} onClick={() => setPayoutId(p.id)}>
                  <Icon name="cash" size={14} className="ic-in" />{p.firm} {usd(p.amount_usd)} · {p.payout_date.slice(5).replace("-", "/")}{p.used ? "（已寫過）" : ""}
                </button>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="note" style={{ margin: 0 }}>每一筆 TA 認證出金可以發一篇文章。你目前的認證出金都寫過了（或還沒有認證出金）。下次出金送審通過後就能再發一篇；已發的文章隨時可以修改</p>
        )
      ) : null}
      {blocked ? null : (<>
      <label style={{ display: "grid", gap: 6 }}>
        <b>標題</b>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required placeholder={kind === "intro" ? "例如：專做黃金的全職交易員，FTMO 出金 3 次" : "例如：Lucid 50K 第一次出金，3 天到帳"} />
      </label>
      <label style={{ display: "grid", gap: 6 }}>
        <b>介紹（一兩句話，顯示在論壇列表）</b>
        <input value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={160} placeholder="例如：第一次用 EOD 帳戶過關，分享我的風控和出金流程" />
      </label>
      <label style={{ display: "grid", gap: 6 }}>
        <b>內文</b>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} required rows={12} placeholder={kind === "intro" ? INTRO_HINT : POST_HINT} />
        <span className="mut" style={{ fontSize: 12, textAlign: "right" }}>{body.length} / 5000</span>
      </label>
      <div style={{ display: "grid", gap: 6 }}>
        <b>照片與影片（可不放）</b>
        <MediaUpload bucket="media" value={media} onChange={setMedia} />
      </div>
      </>)}
      <p className="mut" style={{ margin: 0, fontSize: 13 }}>禁止喊單、帶單、保證獲利與不實績效；被檢舉的文章會先隱藏，等站長看過再決定</p>
      {err ? <p role="alert" style={{ color: "var(--neg)", margin: 0 }}>{err}</p> : null}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn pri" disabled={pending || blocked}>{pending ? "送出中…" : editing ? "儲存修改" : "發布"}</button>
        <button type="button" className="btn light" onClick={() => (onCancel ? onCancel() : router.back())}>取消</button>
      </div>
    </form>
  );
}
