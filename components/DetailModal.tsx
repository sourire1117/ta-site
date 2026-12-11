"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Portal from "@/components/Portal";

// 詳細規則的跳出視窗：按背景、× 或 Esc 關閉（等於按上一頁，網址會回到列表）
export default function DetailModal({ children, full }: { children: React.ReactNode; full: string }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const close = () => router.back();
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    box.current?.focus();
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // 從視窗裡點到其他頁面時，視窗自己收起來
  if (path !== full) return null;
  return (
    <Portal>
      <div className="dm-back" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="dm-box" role="dialog" aria-modal="true" tabIndex={-1} ref={box}>
          <div className="dm-bar">
            <a href={full} className="dm-full">開成完整頁面 ↗</a>
            <button type="button" className="dm-x" onClick={close} aria-label="關閉">×</button>
          </div>
          <div className="dm-scroll">{children}</div>
        </div>
      </div>
    </Portal>
  );
}
