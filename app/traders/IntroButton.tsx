"use client";
import { useState } from "react";
import Icon from "@/components/Icon";
import IntroPanel from "@/components/IntroPanel";

export default function IntroButton({ label }: { label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn light" onClick={() => setOpen(true)}><Icon name="pen" size={14} className="ic-in" />{label}</button>
      {open ? <IntroPanel onClose={() => setOpen(false)} /> : null}
    </>
  );
}
