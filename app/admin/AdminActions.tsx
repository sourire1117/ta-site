"use client";
import { useState, useTransition } from "react";
import { adminAct, replyTicket, setTicketStatus, updatePost, deletePost, updateComment, deleteComment, updateTrader, setBan } from "./actions";

type Res = { ok?: boolean; error?: string };
// 共用：送出中狀態＋結果訊息
function useRun() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const run = (fn: () => Promise<Res>, okText: string, confirmText?: string) => {
    if (confirmText && !confirm(confirmText)) return;
    setMsg("");
    start(async () => { const r = await fn(); setMsg(r.error ? "⚠ " + r.error : okText); });
  };
  return { pending, msg, run };
}
const Msg = ({ m }: { m: string }) => (m ? <span className={"adm-msg" + (m.startsWith("⚠") ? " bad" : "")}>{m}</span> : null);

export function ReportActions({ id, banned, open }: { id: number; banned: boolean; open: boolean }) {
  const { pending, msg, run } = useRun();
  return (
    <div className="adm-acts">
      {open ? <>
        <button type="button" className="btn sm adm-del" disabled={pending} onClick={() => run(() => adminAct(id, "delete"), "已刪除", "確定刪除這則內容？刪除後無法復原")}>刪除內容</button>
        <button type="button" className="btn sm" disabled={pending} onClick={() => run(() => adminAct(id, "keep"), "已保留")}>保留、結案</button>
      </> : null}
      {banned
        ? <button type="button" className="btn sm" disabled={pending} onClick={() => run(() => adminAct(id, "unban"), "已解除禁言")}>解除禁言</button>
        : <button type="button" className="btn sm adm-ban" disabled={pending} onClick={() => run(() => adminAct(id, "ban", "檢舉後禁言"), "已禁言", "確定禁言這個帳號？禁言後不能發文、留言")}>禁言作者</button>}
      <Msg m={msg} />
    </div>
  );
}

export function BanButton({ userId, banned }: { userId: string; banned: boolean }) {
  const { pending, msg, run } = useRun();
  return (
    <span className="adm-inline">
      {banned
        ? <button type="button" className="btn sm" disabled={pending} onClick={() => run(() => setBan(userId, false), "已解除")}>解除禁言</button>
        : <button type="button" className="btn sm adm-ban" disabled={pending} onClick={() => run(() => setBan(userId, true), "已禁言", "確定禁言這個帳號？禁言後不能發文、留言")}>禁言</button>}
      <Msg m={msg} />
    </span>
  );
}

const TEMPLATES: [string, string][] = [
  ["收到", "你好，我們已經收到你的訊息，會盡快處理，有進一步消息會再通知你"],
  ["認證通過", "你好，出金證明已經確認完成，交易員認證已通過 🎉\n現在可以到「出金論壇」編輯自我介紹、發表文章了。恭喜出金！"],
  ["補資料", "你好，為了完成交易員認證，麻煩再提供：\n1. PropFirm 出金頁面或儀表板截圖\n2. PropFirm 寄到 Gmail 的出金通知信截圖\n姓名、地址、帳號編號可以先打馬賽克，直接回覆這封信附上即可"],
  ["已修正", "你好，謝謝你的回報！問題已經修正，可以重新整理頁面再試一次。如果還有狀況，直接回覆這封信告訴我們"],
  ["合作", "你好，感謝你對 TA 的合作興趣！方便的話請提供合作方式與聯絡窗口（Discord 或 Email），我們會再跟你約時間詳談"],
];

export function TicketReply({ id, open }: { id: number; open: boolean }) {
  const { pending, msg, run } = useRun();
  const [text, setText] = useState("");
  return (
    <div className="adm-reply">
      <div className="adm-tpl">
        {TEMPLATES.map(([k, v]) => <button key={k} type="button" className="adm-chip" onClick={() => setText(v)}>{k}</button>)}
      </div>
      <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="輸入回覆，會從 support@tapropfirm.com 寄給會員" maxLength={5000} />
      <div className="adm-acts">
        {open ? <button type="button" className="btn pri sm" disabled={pending || !text.trim()} onClick={() => run(async () => { const r = await replyTicket(id, text, true); if (!r.error) setText(""); return r; }, "已回覆並結案 ✓")}>回覆並結案</button> : null}
        <button type="button" className={"btn sm" + (open ? "" : " pri")} disabled={pending || !text.trim()} onClick={() => run(async () => { const r = await replyTicket(id, text, false); if (!r.error) setText(""); return r; }, "已回覆 ✓")}>只回覆</button>
        {open
          ? <button type="button" className="btn light sm" disabled={pending} onClick={() => run(() => setTicketStatus(id, "resolved"), "已結案 ✓")}>不回覆，直接結案</button>
          : <button type="button" className="btn light sm" disabled={pending} onClick={() => run(() => setTicketStatus(id, "open"), "已重新打開")}>重新打開</button>}
        <Msg m={msg} />
      </div>
    </div>
  );
}

export function PostEditor({ p }: { p: { id: number; title: string; summary: string | null; body: string; hidden: boolean } }) {
  const { pending, msg, run } = useRun();
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ title: p.title, summary: p.summary ?? "", body: p.body, hidden: p.hidden });
  return (
    <div className="adm-edit">
      {edit ? (
        <div className="adm-form">
          <label>標題<input value={f.title} maxLength={80} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label>介紹<input value={f.summary} maxLength={160} onChange={(e) => setF({ ...f, summary: e.target.value })} /></label>
          <label>內文<textarea rows={8} value={f.body} maxLength={5000} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
          <label className="adm-check"><input type="checkbox" checked={f.hidden} onChange={(e) => setF({ ...f, hidden: e.target.checked })} />隱藏這篇（只有作者自己看得到）</label>
        </div>
      ) : null}
      <div className="adm-acts">
        {edit ? <>
          <button type="button" className="btn pri sm" disabled={pending} onClick={() => run(async () => { const r = await updatePost(p.id, f); if (!r.error) setEdit(false); return r; }, "已儲存 ✓")}>儲存</button>
          <button type="button" className="btn light sm" onClick={() => setEdit(false)}>取消</button>
        </> : <button type="button" className="btn sm" onClick={() => setEdit(true)}>編輯</button>}
        <button type="button" className="btn sm" disabled={pending} onClick={() => run(() => updatePost(p.id, { ...f, hidden: !p.hidden }), p.hidden ? "已公開" : "已隱藏")}>{p.hidden ? "取消隱藏" : "隱藏"}</button>
        <button type="button" className="btn sm adm-del" disabled={pending} onClick={() => run(() => deletePost(p.id), "已刪除", `確定刪除「${p.title}」？留言、按讚會一起刪除，無法復原`)}>刪除</button>
        <Msg m={msg} />
      </div>
    </div>
  );
}

export function CommentEditor({ c }: { c: { id: number; author_name: string; body: string; hidden: boolean } }) {
  const { pending, msg, run } = useRun();
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ author: c.author_name, body: c.body, hidden: c.hidden });
  return (
    <div className="adm-edit">
      {edit ? (
        <div className="adm-form">
          <label>顯示名稱<input value={f.author} maxLength={40} onChange={(e) => setF({ ...f, author: e.target.value })} /></label>
          <label>留言<textarea rows={3} value={f.body} maxLength={1000} onChange={(e) => setF({ ...f, body: e.target.value })} /></label>
        </div>
      ) : null}
      <div className="adm-acts">
        {edit ? <>
          <button type="button" className="btn pri sm" disabled={pending} onClick={() => run(async () => { const r = await updateComment(c.id, f); if (!r.error) setEdit(false); return r; }, "已儲存 ✓")}>儲存</button>
          <button type="button" className="btn light sm" onClick={() => setEdit(false)}>取消</button>
        </> : <button type="button" className="btn sm" onClick={() => setEdit(true)}>編輯</button>}
        <button type="button" className="btn sm" disabled={pending} onClick={() => run(() => updateComment(c.id, { ...f, hidden: !c.hidden }), c.hidden ? "已公開" : "已隱藏")}>{c.hidden ? "取消隱藏" : "隱藏"}</button>
        <button type="button" className="btn sm adm-del" disabled={pending} onClick={() => run(() => deleteComment(c.id), "已刪除", "確定刪除這則留言？無法復原")}>刪除</button>
        <Msg m={msg} />
      </div>
    </div>
  );
}

export function TraderEditor({ t }: { t: { user_id: string; display_name: string; contact: string | null; avatar_url: string | null } }) {
  const { pending, msg, run } = useRun();
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ name: t.display_name, contact: t.contact ?? "", clearAvatar: false });
  return (
    <div className="adm-edit">
      {edit ? (
        <div className="adm-form">
          <label>交易員名稱<input value={f.name} maxLength={40} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>聯絡方式（原始資料）<input value={f.contact} maxLength={120} onChange={(e) => setF({ ...f, contact: e.target.value })} /></label>
          {t.avatar_url ? <label className="adm-check"><input type="checkbox" checked={f.clearAvatar} onChange={(e) => setF({ ...f, clearAvatar: e.target.checked })} />移除大頭貼</label> : null}
        </div>
      ) : null}
      <div className="adm-acts">
        {edit ? <>
          <button type="button" className="btn pri sm" disabled={pending} onClick={() => run(async () => { const r = await updateTrader(t.user_id, f); if (!r.error) setEdit(false); return r; }, "已儲存 ✓")}>儲存</button>
          <button type="button" className="btn light sm" onClick={() => setEdit(false)}>取消</button>
        </> : <button type="button" className="btn sm" onClick={() => setEdit(true)}>編輯資料</button>}
        <Msg m={msg} />
      </div>
    </div>
  );
}
