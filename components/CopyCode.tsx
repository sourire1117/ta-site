"use client";
import { useState } from "react";

export default function CopyCode({ code }: { code: string }) {
  const [ok, setOk] = useState(false);
  if (!code) return <span className="mut" style={{ fontSize: 13 }}>折扣碼即將上架</span>;
  return <button type="button" className="btn pri" onClick={() => { navigator.clipboard?.writeText(code); setOk(true); }}>{ok ? "已複製 ✓" : `複製折扣碼 ${code}`}</button>;
}
