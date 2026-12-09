"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePost, deleteComment, editComment, report } from "../../actions";

function ReportButton({ onReport }: { onReport: (reason: string) => Promise<{ error?: string } | { ok: boolean }> }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [done, setDone] = useState("");
  const [pending, start] = useTransition();
  if (done) return <span className="mut" style={{ fontSize: 12 }}>{done}</span>;
  if (!open) return <button type="button" className="link-btn" onClick={() => setOpen(true)}>檢舉</button>;
  return (
    <span style={{ display: "inline-flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
      <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} placeholder="原因（選填）" aria-label="檢舉原因" style={{ padding: "4px 8px", fontSize: 13 }} />
      <button type="button" className="btn sm" disabled={pending} onClick={() => start(async () => { const r = await onReport(reason); setDone("error" in r && r.error ? r.error : "已檢舉，內容會先隱藏，等站長確認"); })}>送出檢舉</button>
      <button type="button" className="link-btn" onClick={() => setOpen(false)}>取消</button>
    </span>
  );
}

export function PostTools({ id, mine, loggedIn }: { id: number; mine: boolean; loggedIn: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="tools">
      {mine ? (
        <>
          <Link href={`/traders/new?edit=${id}`} className="link-btn">修改</Link>
          <button type="button" className="link-btn" disabled={pending} onClick={() => { if (confirm("確定刪除這篇文章？留言也會一起刪除。")) start(async () => { await deletePost(id); router.push("/traders"); }); }}>刪除</button>
        </>
      ) : loggedIn ? <ReportButton onReport={(r) => report({ postId: id }, r)} /> : null}
    </div>
  );
}

export function CommentTools({ id, postId, body, mine, loggedIn }: { id: number; postId: number; body: string; mine: boolean; loggedIn: boolean }) {
  const [pending, start] = useTransition();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(body);
  const [err, setErr] = useState("");
  if (editing) {
    return (
      <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
        <textarea rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} aria-label="修改留言" />
        {err ? <span role="alert" style={{ color: "var(--neg)", fontSize: 13 }}>{err}</span> : null}
        <div className="tools" style={{ marginTop: 0 }}>
          <button type="button" className="btn sm pri" disabled={pending || !text.trim()} onClick={() => start(async () => { const r = await editComment(id, postId, text); if ("error" in r && r.error) setErr(r.error); else setEditing(false); })}>儲存</button>
          <button type="button" className="link-btn" onClick={() => { setEditing(false); setText(body); }}>取消</button>
        </div>
      </div>
    );
  }
  return (
    <>
      <p>{body}</p>
      {mine ? (
        <div className="tools">
          <button type="button" className="link-btn" onClick={() => setEditing(true)}>修改</button>
          <button type="button" className="link-btn" disabled={pending} onClick={() => start(async () => { await deleteComment(id, postId); })}>刪除</button>
        </div>
      ) : loggedIn ? <div className="tools"><ReportButton onReport={(r) => report({ commentId: id }, r)} /></div> : null}
    </>
  );
}
