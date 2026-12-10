"use client";
import { useState, useTransition } from "react";
import { adminAct } from "./actions";

export function ReportActions({ id, banned, open }: { id: number; banned: boolean; open: boolean }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const run = (a: "delete" | "keep" | "ban" | "unban", confirmText?: string) => {
    if (confirmText && !confirm(confirmText)) return;
    start(async () => { const r = await adminAct(id, a, a === "ban" ? "檢舉後禁言" : undefined); setMsg("error" in r && r.error ? r.error : "已處理"); });
  };
  return (
    <div className="adm-acts">
      {open ? <>
        <button type="button" className="btn sm adm-del" disabled={pending} onClick={() => run("delete", "確定刪除這則內容？刪除後無法復原")}>刪除內容</button>
        <button type="button" className="btn sm" disabled={pending} onClick={() => run("keep")}>保留、結案</button>
      </> : null}
      {banned
        ? <button type="button" className="btn sm" disabled={pending} onClick={() => run("unban")}>解除禁言</button>
        : <button type="button" className="btn sm adm-ban" disabled={pending} onClick={() => run("ban", "確定禁言這個帳號？禁言後不能發文、留言")}>禁言作者</button>}
      {msg ? <span className="mut" style={{ fontSize: 12 }}>{msg}</span> : null}
    </div>
  );
}

export function UnbanButton({ userId }: { userId: string }) {
  const [pending, start] = useTransition();
  return <button type="button" className="btn sm" disabled={pending} onClick={() => start(async () => { await adminAct(0, "unban", undefined, userId); })}>解除禁言</button>;
}
