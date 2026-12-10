"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// 彈出視窗放到 body 最外層，避免被有動畫（transform）的區塊卡住、被其他東西擋住
export default function Portal({ children }: { children: React.ReactNode }) {
  const [ok, setOk] = useState(false);
  useEffect(() => setOk(true), []);
  return ok ? createPortal(children, document.body) : null;
}
