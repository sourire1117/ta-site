import { moderate } from "./actions";

export const metadata = { title: "處理檢舉 · TA PropFirm 交易助教", robots: { index: false } };

const DONE: Record<string, string> = {
  deleted: "已刪除被檢舉的內容 ✓",
  kept: "已保留，這則檢舉結案 ✓",
  "done:deleted": "這則檢舉已經處理過（已刪除）",
  "done:kept": "這則檢舉已經處理過（已保留）",
  notfound: "找不到這則檢舉，連結可能無效",
  bad: "處理失敗，請稍後再試",
};

export default async function ReportModerate({ searchParams }: { searchParams: Promise<{ t?: string; a?: string; done?: string }> }) {
  const { t = "", a = "", done } = await searchParams;
  const del = a === "delete";
  return (
    <main className="hero" style={{ minHeight: "60vh" }}>
      <div className="wrap">
        {done ? <h1>{DONE[done] ?? DONE.bad}</h1> : (
          <>
            <h1>{del ? "確認刪除被檢舉的內容？" : "保留這則內容、結案？"}</h1>
            <p>{del ? "刪除後無法復原，文章的留言也會一起刪除" : "內容會繼續公開，這則檢舉標記為已處理"}</p>
            <form action={moderate} style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "center" }}>
              <input type="hidden" name="t" value={t} />
              <input type="hidden" name="a" value={del ? "delete" : "keep"} />
              <button className="btn pri" style={del ? { background: "#d23a4f", borderColor: "#d23a4f" } : undefined}>{del ? "確認刪除" : "確認保留"}</button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
