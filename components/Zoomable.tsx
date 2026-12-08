"use client";
// 圖表外框：預設「全貌」塞滿寬度；可以放大後左右滑動（手指滑、滑鼠拖曳、觸控板都可以），也可以 Ctrl＋滾輪縮放
import { useEffect, useRef, useState } from "react";

const LEVELS = [1, 1.5, 2, 3, 4];

export default function Zoomable({ children, start = "left" }: { children: React.ReactNode; start?: "left" | "right" }) {
  const [z, setZ] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);

  // 換倍率時，維持畫面中間看的那個位置
  const zoomTo = (next: number) => {
    const el = box.current;
    const n = Math.max(0, Math.min(LEVELS.length - 1, next));
    if (!el || n === z) return;
    const mid = (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth;
    setZ(n);
    requestAnimationFrame(() => { el.scrollLeft = mid * el.scrollWidth - el.clientWidth / 2; });
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (start === "right") el.scrollLeft = el.scrollWidth;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      setZ((cur) => {
        const n = Math.max(0, Math.min(LEVELS.length - 1, cur + (e.deltaY < 0 ? 1 : -1)));
        const mid = (el.scrollLeft + e.offsetX) / el.scrollWidth;
        requestAnimationFrame(() => { el.scrollLeft = mid * el.scrollWidth - e.offsetX; });
        return n;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zoomed = z > 0;
  const btn = (label: string, onClick: () => void, disabled: boolean, aria: string) => (
    <button type="button" className="btn sm" aria-label={aria} disabled={disabled} onClick={onClick} style={{ minWidth: 34, padding: "0 10px" }}>{label}</button>
  );
  return (
    <div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "flex-end", marginBottom: 6, fontSize: 13 }}>
        <span className="mut" style={{ marginRight: "auto" }}>{zoomed ? "可以左右滑動或拖曳查看" : "全貌"}</span>
        {btn("−", () => zoomTo(z - 1), z === 0, "縮小")}
        <span className="num mut" style={{ minWidth: 34, textAlign: "center" }}>{LEVELS[z]}×</span>
        {btn("＋", () => zoomTo(z + 1), z === LEVELS.length - 1, "放大")}
        <button type="button" className="btn sm" disabled={!zoomed} onClick={() => zoomTo(0)}>看全貌</button>
      </div>
      <div
        ref={box}
        style={{ overflowX: "auto", cursor: zoomed ? "grab" : "default", paddingBottom: zoomed ? 6 : 0, touchAction: "pan-x pan-y" }}
        onPointerDown={(e) => { if (zoomed && e.pointerType === "mouse") { drag.current = { x: e.clientX, left: box.current!.scrollLeft }; (e.currentTarget as HTMLDivElement).style.cursor = "grabbing"; } }}
        onPointerMove={(e) => { if (drag.current && box.current) box.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x); }}
        onPointerUp={(e) => { drag.current = null; (e.currentTarget as HTMLDivElement).style.cursor = zoomed ? "grab" : "default"; }}
        onPointerLeave={(e) => { drag.current = null; (e.currentTarget as HTMLDivElement).style.cursor = zoomed ? "grab" : "default"; }}
      >
        <div style={{ width: `${LEVELS[z] * 100}%`, userSelect: zoomed ? "none" : undefined }}>{children}</div>
      </div>
    </div>
  );
}
