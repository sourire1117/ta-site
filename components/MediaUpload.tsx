"use client";
import { useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import Icon from "@/components/Icon";

// 上傳照片或影片：照片 10MB 內、影片 1 分鐘內（50MB 內），最多 6 個
// bucket = "media"（論壇，公開）或 "reports"（回報問題，只有站長看得到）
export type MediaItem = { url: string; type: "image" | "video"; path: string };
const MAX_VIDEO_SEC = 60;

const videoSeconds = (f: File) => new Promise<number>((ok) => {
  const v = document.createElement("video"); v.preload = "metadata";
  v.onloadedmetadata = () => { URL.revokeObjectURL(v.src); ok(v.duration || 0); };
  v.onerror = () => ok(Infinity);
  v.src = URL.createObjectURL(f);
});

export default function MediaUpload({ bucket, value, onChange, max = 6, pdf = false }: { bucket: "media" | "reports"; value: MediaItem[]; onChange: (v: MediaItem[]) => void; max?: number; pdf?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setMsg("");
    const list = [...files].slice(0, max - value.length);
    if (files.length > list.length) setMsg(`最多 ${max} 個檔案`);
    setBusy(true);
    const out: MediaItem[] = [];
    try {
      const sb = supabaseBrowser();
      const { data } = await sb.auth.getUser();
      if (!data.user) throw new Error("請先登入");
      for (const f of list) {
        const isVideo = f.type.startsWith("video/"), isImg = f.type.startsWith("image/"), isPdf = pdf && f.type === "application/pdf";
        if (!isVideo && !isImg && !isPdf) { setMsg(`「${f.name}」不是照片或影片`); continue; }
        if ((isImg || isPdf) && f.size > 10 * 1024 * 1024) { setMsg(`「${f.name}」超過 10MB`); continue; }
        if (isVideo) {
          if (f.size > 50 * 1024 * 1024) { setMsg(`「${f.name}」超過 50MB`); continue; }
          const sec = await videoSeconds(f);
          if (sec > MAX_VIDEO_SEC + 0.5) { setMsg(`「${f.name}」有 ${Math.round(sec)} 秒，影片請剪在 1 分鐘內`); continue; }
        }
        const ext = (f.name.split(".").pop() || (isVideo ? "mp4" : "jpg")).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
        const path = `${data.user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error } = await sb.storage.from(bucket).upload(path, f, { contentType: f.type, upsert: false });
        if (error) { setMsg("上傳失敗，請稍後再試"); continue; }
        const url = bucket === "media" ? sb.storage.from(bucket).getPublicUrl(path).data.publicUrl : "";
        out.push({ url, path, type: isVideo ? "video" : "image" });
      }
    } catch (e) {
      setMsg((e as Error).message || "上傳失敗");
    }
    setBusy(false);
    if (out.length) onChange([...value, ...out]);
    if (ref.current) ref.current.value = "";
  };
  return (
    <div className="mup">
      <div className="mup-list">
        {value.map((m, i) => (
          <div key={m.path} className="mup-item">
            {m.url ? (m.type === "video" ? <video src={m.url} muted playsInline /> : <img src={m.url} alt="" />) : <span className="mup-file"><Icon name="camera" size={18} />{m.type === "video" ? "影片" : "檔案"} {i + 1}</span>}
            <button type="button" className="mup-x" aria-label="移除" onClick={() => onChange(value.filter((x) => x.path !== m.path))}>×</button>
          </div>
        ))}
        {value.length < max ? (
          <button type="button" className="mup-add" disabled={busy} onClick={() => ref.current?.click()}>
            <Icon name="upload" size={20} /><span>{busy ? "上傳中…" : "加入照片／影片"}</span>
          </button>
        ) : null}
      </div>
      <input ref={ref} type="file" hidden multiple accept={"image/*,video/mp4,video/webm,video/quicktime" + (pdf ? ",application/pdf" : "")} onChange={(e) => pick(e.target.files)} />
      <p className="mut" style={{ fontSize: 12, margin: "6px 0 0" }}>照片 10MB 內；影片限 1 分鐘內、50MB 內；最多 {max} 個。{bucket === "reports" ? "附件只有 TA 站長看得到" : "上傳的內容會公開在文章裡，個資請先打碼"}</p>
      {msg ? <p role="alert" style={{ color: "var(--neg)", fontSize: 12.5, margin: "4px 0 0" }}>{msg}</p> : null}
    </div>
  );
}
