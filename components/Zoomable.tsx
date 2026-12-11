"use client";
// 像 TradingView 一樣操作圖表：
// 滑鼠滾輪＝以游標為中心縮放；按住拖曳＝左右移動；觸控板左右滑＝移動；手機雙指＝縮放、單指左右拖＝移動；雙擊＝回到全貌。
// 左邊 Y 軸固定不動；縮放只拉寬，高度不變。Y 軸可依「目前看得到的範圍」自動調整刻度（像 TradingView）。
export type Vis = { from: number; to: number }; // 目前看得到的範圍（0～1）
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const MAX = 24;
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export default function Zoomable({ height, axisWidth, axis, plot, start = "left" }: {
  height: number; axisWidth: number; axis: React.ReactNode | ((vis: Vis) => React.ReactNode); plot: (width: number, vis: Vis) => React.ReactNode; start?: "left" | "right";
}) {
  const [cw, setCw] = useState(0);
  const [view, setView] = useState({ z: 1, off: 0 }); // z＝放大倍率，off＝往右捲了幾 px
  const box = useRef<HTMLDivElement>(null);
  const vref = useRef(view); vref.current = view;
  const cwRef = useRef(0); cwRef.current = cw;
  const pts = useRef(new Map<number, number>()); // 正在按的手指／滑鼠 → clientX
  const last = useRef<{ x: number; d: number } | null>(null);

  const clamp = (z: number, off: number) => {
    const c = cwRef.current;
    const zz = Math.max(1, Math.min(MAX, z));
    return { z: zz, off: Math.max(0, Math.min(c * zz - c, off)) };
  };
  // 以畫面上 px 位置為中心縮放
  const zoomAt = (factor: number, px: number) => {
    const { z, off } = vref.current;
    const nz = Math.max(1, Math.min(MAX, z * factor));
    setView(clamp(nz, ((off + px) / z) * nz - px));
  };

  useIso(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCw(el.clientWidth));
    ro.observe(el);
    setCw(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (start === "right") setView((v) => clamp(v.z, 1e9)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [cw]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const px = e.clientX - el.getBoundingClientRect().left;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { // 觸控板左右滑 → 移動
        e.preventDefault();
        const { z, off } = vref.current;
        setView(clamp(z, off + e.deltaX));
        return;
      }
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), px);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const spread = () => { const xs = [...pts.current.values()]; return xs.length > 1 ? Math.abs(xs[0] - xs[1]) : 0; };
  const center = () => { const xs = [...pts.current.values()]; return xs.reduce((a, b) => a + b, 0) / xs.length; };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, e.clientX);
    last.current = { x: center(), d: spread() };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pts.current.has(e.pointerId) || !last.current) return;
    pts.current.set(e.pointerId, e.clientX);
    const x = center(), d = spread();
    const left = box.current!.getBoundingClientRect().left;
    const { z, off } = vref.current;
    let nz = z;
    if (d && last.current.d) nz = Math.max(1, Math.min(MAX, z * (d / last.current.d))); // 雙指縮放
    const px = x - left;
    const anchor = ((off + (last.current.x - left)) / z) * nz; // 上一刻手指下的位置
    setView(clamp(nz, anchor - px));
    last.current = { x, d };
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pts.current.delete(e.pointerId);
    last.current = pts.current.size ? { x: center(), d: spread() } : null;
  };

  const w = Math.max(200, Math.floor(cw * view.z));
  const zoomed = view.z > 1.001;
  const vis: Vis = cw ? { from: view.off / w, to: Math.min(1, (view.off + cw) / w) } : { from: 0, to: 1 };
  return (
    <div>
      <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "flex-end", marginBottom: 6, fontSize: 13 }}>
        <span className="mut zoom-hint" style={{ marginRight: "auto" }}>滾輪縮放 · 拖曳移動 · 雙擊回全貌</span>
        <button type="button" className="btn sm" aria-label="縮小" disabled={!zoomed} onClick={() => zoomAt(1 / 1.5, cw / 2)} style={{ minWidth: 34, padding: "0 10px" }}>−</button>
        <span className="num mut" style={{ minWidth: 38, textAlign: "center" }}>{view.z.toFixed(1)}×</span>
        <button type="button" className="btn sm" aria-label="放大" disabled={view.z >= MAX} onClick={() => zoomAt(1.5, cw / 2)} style={{ minWidth: 34, padding: "0 10px" }}>＋</button>
        <button type="button" className="btn sm" disabled={!zoomed} onClick={() => setView({ z: 1, off: 0 })}>看全貌</button>
      </div>
      <div style={{ display: "flex" }}>
        <svg width={axisWidth} height={height} style={{ flex: "none", display: "block" }} aria-hidden="true">{typeof axis === "function" ? axis(vis) : axis}</svg>
        <div
          ref={box}
          style={{ flex: 1, overflow: "hidden", cursor: zoomed ? "grab" : "zoom-in", touchAction: "pan-y", userSelect: "none", position: "relative" }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onDoubleClick={() => setView({ z: 1, off: 0 })}
        >
          {cw ? <div style={{ width: w, transform: `translateX(${-view.off}px)` }}>{plot(w, vis)}</div> : <div style={{ height }} />}
        </div>
      </div>
      {zoomed ? (
        <div aria-hidden="true" style={{ marginLeft: axisWidth, height: 4, background: "var(--soft)", borderRadius: 4, marginTop: 6, position: "relative" }}>
          <div style={{ position: "absolute", top: 0, height: 4, borderRadius: 4, background: "#bcd0ee", left: `${(view.off / w) * 100}%`, width: `${(cw / w) * 100}%` }} />
        </div>
      ) : null}
    </div>
  );
}
