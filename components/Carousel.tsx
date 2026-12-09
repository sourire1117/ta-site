"use client";
import { useEffect, useRef, useState } from "react";

// 左右滑動的卡片列：手機用手指滑，電腦用左右箭頭或觸控板
export default function Carousel({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: true, r: false });
  const check = () => { const el = ref.current; if (!el) return; setEdge({ l: el.scrollLeft < 4, r: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 }); };
  useEffect(() => { check(); const el = ref.current; el?.addEventListener("scroll", check, { passive: true }); window.addEventListener("resize", check); return () => { el?.removeEventListener("scroll", check); window.removeEventListener("resize", check); }; }, []);
  const move = (d: number) => { const el = ref.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.9, behavior: "smooth" }); };
  return (
    <div className="car">
      <div className="car-track" ref={ref} role="region" aria-label={label} tabIndex={0}>{children}</div>
      {!edge.l ? <button type="button" className="car-btn l" aria-label="上一組" onClick={() => move(-1)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg></button> : null}
      {!edge.r ? <button type="button" className="car-btn r" aria-label="下一組" onClick={() => move(1)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg></button> : null}
    </div>
  );
}
