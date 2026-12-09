"use client";
import Icon from "@/components/Icon";
// 更換頭像：選圖 → 裁成正方形、縮到 320px → 上傳到 Supabase Storage → 存成自訂頭像
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { setAvatar } from "@/app/account/avatarActions";

async function squareWebp(file: File, size = 320): Promise<Blob> {
  const img = await createImageBitmap(file);
  const s = Math.min(img.width, img.height);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  c.getContext("2d")!.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("convert"))), "image/webp", 0.86));
}

export default function AvatarUpload({ current, name, size = 80, custom, onChange }: { current: string | null; name: string; size?: number; custom: boolean; onChange?: (url: string | null) => void }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [src, setSrc] = useState(current);
  const [isCustom, setIsCustom] = useState(custom);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (!/^image\/(png|jpe?g|webp|gif|heic|heif)$/.test(f.type)) return setMsg("請選擇 JPG、PNG 或 WebP 圖片");
    if (f.size > 10 * 1024 * 1024) return setMsg("圖片太大了，請選 10MB 以內");
    setBusy(true); setMsg("");
    try {
      const sb = supabaseBrowser();
      const { data } = await sb.auth.getUser();
      if (!data.user) throw new Error("login");
      const blob = await squareWebp(f);
      const path = `${data.user.id}/${Date.now()}.webp`;
      const { error } = await sb.storage.from("avatars").upload(path, blob, { contentType: "image/webp", upsert: false });
      if (error) throw error;
      const url = sb.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      const r = await setAvatar(url);
      if ("error" in r && r.error) throw new Error(r.error);
      setSrc(url); setIsCustom(true); onChange?.(url); setMsg("✔ 頭像已更新");
      router.refresh();
    } catch {
      setMsg("上傳失敗，請換一張圖片再試");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  const reset = async () => {
    setBusy(true);
    const r = await setAvatar(null);
    setBusy(false);
    if ("url" in r) { setSrc(r.url ?? null); setIsCustom(false); onChange?.(r.url ?? null); setMsg("已恢復 Google 頭像"); router.refresh(); }
  };

  return (
    <div className="avatar-up">
      <button type="button" className="trader-ring avatar-btn" style={{ width: size, height: size }} onClick={() => input.current?.click()} disabled={busy} aria-label="更換頭像">
        {src ? <img src={src} alt="" referrerPolicy="no-referrer" /> : <span className="trader-initial" style={{ fontSize: size * 0.36 }}>{(name || "?").slice(0, 1)}</span>}
        <span className="avatar-cam" aria-hidden="true">{busy ? "…" : <Icon name="camera" size={14} />}</span>
      </button>
      <div style={{ display: "grid", gap: 4 }}>
        <button type="button" className="btn sm light" onClick={() => input.current?.click()} disabled={busy}>{busy ? "上傳中…" : "更換頭像"}</button>
        {isCustom ? <button type="button" className="link-btn" onClick={reset} disabled={busy}>恢復 Google 頭像</button> : null}
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {msg ? <p role="status" style={{ margin: 0, fontSize: 13, color: msg.startsWith("上傳失敗") || msg.startsWith("請") || msg.startsWith("圖片") ? "var(--neg)" : "var(--pos)", flexBasis: "100%" }}>{msg}</p> : null}
    </div>
  );
}
