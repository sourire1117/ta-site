"use client";
import { useEffect, useState } from "react";
import Portal from "./Portal";
import IntroForm from "@/app/traders/new/IntroForm";

type Data = { markets: string[]; firms: string[]; init: Parameters<typeof IntroForm>[0]["init"] };

// 編輯自我介紹：跟「帳戶與設定」一樣從右側滑出，不用換頁
export default function IntroPanel({ onClose }: { onClose: () => void }) {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState("");
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    fetch("/api/forum/intro", { cache: "no-store" }).then(async (r) => { const j = await r.json(); if (!r.ok) setErr(j.error ?? "讀取失敗"); else setD(j); }).catch(() => setErr("讀取失敗，請稍後再試"));
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <Portal>
      <div className="sp-back" onClick={onClose}>
        <aside className="sp sp-wide" role="dialog" aria-modal="true" aria-labelledby="ip-title" onClick={(e) => e.stopPropagation()}>
          <div className="sp-head">
            <h2 id="ip-title">編輯自我介紹</h2>
            <button className="lm-x" aria-label="關閉" onClick={onClose}>×</button>
          </div>
          <p className="mut" style={{ fontSize: 13, margin: "0 0 12px" }}>名字、聯絡方式、主要交易、考試資助與介紹，讓大家一眼認識你</p>
          {saved ? <p className="sp-ok">已儲存 ✓</p> : null}
          {err ? <p className="mut">{err}</p> : !d ? <p className="mut">讀取中…</p> : (
            <div className="sp-form"><IntroForm init={d.init} markets={d.markets} firms={d.firms} onCancel={onClose} onSaved={() => { setSaved(true); setTimeout(onClose, 900); }} /></div>
          )}
        </aside>
      </div>
    </Portal>
  );
}
