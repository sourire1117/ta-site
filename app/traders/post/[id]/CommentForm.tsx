"use client";
import { useState, useTransition } from "react";
import { addComment } from "../../actions";

export default function CommentForm({ postId, name }: { postId: number; name: string }) {
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <form
      className="card"
      style={{ marginTop: 12, display: "grid", gap: 8 }}
      onSubmit={(e) => {
        e.preventDefault();
        setErr("");
        start(async () => {
          const r = await addComment(postId, text);
          if ("error" in r && r.error) setErr(r.error);
          else setText("");
        });
      }}
    >
      <label htmlFor="cmt" className="mut" style={{ fontSize: 13 }}>以 <b style={{ color: "var(--ink)" }}>{name}</b> 留言</label>
      <textarea id="cmt" rows={3} maxLength={1000} required value={text} onChange={(e) => setText(e.target.value)} placeholder="友善交流，問問題或給作者鼓勵" />
      {err ? <p role="alert" style={{ color: "var(--neg)", margin: 0 }}>{err}</p> : null}
      <div><button className="btn pri sm" disabled={pending || !text.trim()}>{pending ? "送出中…" : "送出留言"}</button></div>
    </form>
  );
}
