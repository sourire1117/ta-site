"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePost, deleteComment, editComment } from "../../actions";
import ReportMenu from "@/components/ReportMenu";

export function PostTools({ id, mine, loggedIn }: { id: number; mine: boolean; loggedIn: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="tools">
      {mine ? (
        <>
          <Link href={`/traders/new?edit=${id}`} className="link-btn">修改</Link>
          <button type="button" className="link-btn" disabled={pending} onClick={() => { if (confirm("確定刪除這篇文章？留言也會一起刪除")) start(async () => { await deletePost(id); router.push("/traders"); }); }}>刪除</button>
        </>
      ) : loggedIn ? <ReportMenu postId={id} loggedIn /> : null}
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
      ) : loggedIn ? <div className="tools"><ReportMenu commentId={id} loggedIn /></div> : null}
    </>
  );
}
