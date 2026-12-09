"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { savePost } from "../actions";

type Init = { id?: number; kind: "intro" | "post"; title: string; body: string };

const INTRO_HINT = "例如：\n・交易幾年、主要做什麼商品（黃金、NQ、外匯…）\n・考過哪些 PropFirm、出金幾次\n・你的交易風格與風控習慣\n・想對新手說的話\n・聯絡方式（Discord、IG，可不填）";
const POST_HINT = "例如：這次在哪家出金、花了多久過關、遇到什麼規則、到帳時間與方式……";

export default function PostForm({ name, hasIntro, initial, nextPost = "" }: { name: string; hasIntro: boolean; initial: Init; nextPost?: string }) {
  const router = useRouter();
  const [kind, setKind] = useState<Init["kind"]>(initial.kind === "post" && nextPost && !initial.id && !hasIntro ? "intro" : initial.kind);
  const [title, setTitle] = useState(initial.title);
  const [body, setBody] = useState(initial.body);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const editing = !!initial.id;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    start(async () => {
      const r = await savePost({ id: initial.id, kind, title, body });
      if ("error" in r && r.error) return setErr(r.error);
      if ("id" in r && r.id) router.push(`/traders/post/${r.id}`);
    });
  };
  return (
    <form className="card" onSubmit={submit} style={{ display: "grid", gap: 14 }}>
      <div className="mut" style={{ fontSize: 14 }}>以 <b style={{ color: "var(--ink)" }}>{name}</b> <span className="ok-pill">✔ TA 已認證</span> 的身分發文</div>
      {!editing ? (
        <div role="radiogroup" aria-label="文章類型" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" role="radio" aria-checked={kind === "intro"} disabled={hasIntro} className={"btn sm" + (kind === "intro" ? " pri" : "")} onClick={() => setKind("intro")}>🏅 自我介紹（每人一篇）{hasIntro ? "・已寫過" : ""}</button>
          <button type="button" role="radio" aria-checked={kind === "post"} disabled={!!nextPost} className={"btn sm" + (kind === "post" ? " pri" : "")} onClick={() => setKind("post")}>📝 一般文章（每 7 天一篇）</button>
        </div>
      ) : null}
      {!editing && nextPost ? <p className="note" style={{ margin: 0 }}>一般文章每 7 天限發一篇，下次可以發文：<b>{nextPost}</b>。已經發的文章隨時可以修改。</p> : null}
      {!editing && nextPost && hasIntro ? null : (<>
      <label style={{ display: "grid", gap: 6 }}>
        <b>標題</b>
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} required placeholder={kind === "intro" ? "例如：專做黃金的全職交易員，FTMO 出金 3 次" : "例如：Lucid 50K 第一次出金，3 天到帳"} />
      </label>
      <label style={{ display: "grid", gap: 6 }}>
        <b>內文</b>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} required rows={12} placeholder={kind === "intro" ? INTRO_HINT : POST_HINT} />
        <span className="mut" style={{ fontSize: 12, textAlign: "right" }}>{body.length} / 5000</span>
      </label>
      </>)}
      <p className="mut" style={{ margin: 0, fontSize: 13 }}>禁止喊單、帶單、保證獲利與不實績效；被檢舉的文章會先隱藏，等站長看過再決定。</p>
      {err ? <p role="alert" style={{ color: "var(--neg)", margin: 0 }}>{err}</p> : null}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn pri" disabled={pending || (!editing && kind === "post" && !!nextPost)}>{pending ? "送出中…" : editing ? "儲存修改" : "發布"}</button>
        <button type="button" className="btn light" onClick={() => router.back()}>取消</button>
      </div>
    </form>
  );
}
