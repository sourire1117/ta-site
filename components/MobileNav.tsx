"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import Portal from "./Portal";
import { MENU } from "./NavTabs";
import { askLogin } from "./LoginModal";

const KEY = "ta-traders-seen";

// 手機版選單：左上角 ☰ 或從螢幕左邊緣往右滑打開，從左邊滑出的抽屜
export default function MobileNav({ loggedIn = false, admin = false, name = "", avatar = "", payoutTimes = [] }: { loggedIn?: boolean; admin?: boolean; name?: string; avatar?: string; payoutTimes?: string[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [grp, setGrp] = useState<string | null>(null);
  const [unread, setUnread] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; dx: number } | null>(null);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    let seen = "";
    try { seen = localStorage.getItem(KEY) ?? ""; } catch {}
    setUnread(payoutTimes.filter((t) => t > seen).length);
  }, [path, payoutTimes]);
  useEffect(() => {
    if (!open) return;
    setQ(window.location.search);
    setGrp(path.startsWith("/brokers") ? MENU[1].group : MENU[0].group);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = prev; };
  }, [open, path]);
  // 從螢幕左邊緣往右滑就打開
  useEffect(() => {
    let sx = -1, sy = 0;
    const s = (e: TouchEvent) => { const t = e.touches[0]; if (!open && t.clientX < 22 && window.innerWidth <= 760) { sx = t.clientX; sy = t.clientY; } else sx = -1; };
    const m = (e: TouchEvent) => { if (sx < 0) return; const t = e.touches[0]; if (t.clientX - sx > 50 && Math.abs(t.clientY - sy) < 40) { setOpen(true); sx = -1; } };
    window.addEventListener("touchstart", s, { passive: true });
    window.addEventListener("touchmove", m, { passive: true });
    return () => { window.removeEventListener("touchstart", s); window.removeEventListener("touchmove", m); };
  }, [open]);

  const here = (href: string) => {
    const [p, qs] = href.split("?");
    if (p !== path && !(p !== "/" && path.startsWith(p + "/"))) return false;
    if (!qs) return !q || p === "/ledger" || p === "/calculator" || p === "/traders" || p === "/admin" || p === "/help";
    return decodeURIComponent(q.slice(1)) === decodeURIComponent(qs);
  };
  const main: [string, string, string, number?][] = [
    ["/ledger", "我的帳本", "book"],
    ["/calculator", "倉位換算", "calc"],
    ["/traders", "出金論壇", "chat", unread],
    ...(admin ? [["/admin", "管理員", "shield"] as [string, string, string]] : []),
  ];
  // 抽屜往左滑就關
  const onStart = (e: React.TouchEvent) => { drag.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0 }; };
  const onMove = (e: React.TouchEvent) => {
    if (!drag.current || !panel.current) return;
    const dx = Math.min(0, e.touches[0].clientX - drag.current.x);
    if (Math.abs(e.touches[0].clientY - drag.current.y) > Math.abs(dx) && dx > -10) return;
    drag.current.dx = dx;
    panel.current.style.transition = "none";
    panel.current.style.transform = `translateX(${dx}px)`;
  };
  const onEnd = () => {
    if (!panel.current || !drag.current) return;
    panel.current.style.transition = "";
    panel.current.style.transform = "";
    if (drag.current.dx < -70) setOpen(false);
    drag.current = null;
  };

  return (
    <>
      <button type="button" className="mnav-btn" onClick={() => setOpen(true)} aria-label="打開選單" aria-expanded={open}>
        <span /><span /><span />
        {unread > 0 ? <i className="mnav-dot" aria-hidden="true" /> : null}
      </button>
      {open ? (
        <Portal>
          <div className="mnav-back" onClick={() => setOpen(false)} />
          <nav className="mnav" ref={panel} aria-label="主選單" onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}>
            <div className="mnav-head">
              <img src="/brand/ta-sign-navy.webp" alt="TA" className="mnav-logo for-light" />
              <img src="/brand/ta-sign.webp" alt="" aria-hidden="true" className="mnav-logo for-dark" />
              <button type="button" className="mnav-x" onClick={() => setOpen(false)} aria-label="關閉選單">×</button>
            </div>
            {loggedIn ? (
              <div className="mnav-me">
                {avatar ? <img src={avatar} alt="" /> : <span className="mnav-av">{(name || "我").slice(0, 1)}</span>}
                <div><b>{name || "會員"}</b><small>歡迎回來 👋</small></div>
              </div>
            ) : (
              <button type="button" className="mnav-login" onClick={() => { setOpen(false); askLogin(path); }}>
                <b>登入開始記帳</b><small>用 Google 登入，帳本、論壇都免費</small><span aria-hidden="true">→</span>
              </button>
            )}

            <div className="mnav-list">
              {main.map(([href, label, icon, badge]) => (
                <Link key={href} href={href} className={"mnav-item" + (here(href) ? " on" : "")}>
                  <span className="mnav-ic"><Icon name={icon as never} size={18} /></span>{label}
                  {badge ? <em className="mnav-badge">{badge > 9 ? "9+" : badge}</em> : null}
                </Link>
              ))}
            </div>

            {MENU.map((g) => {
              const on = grp === g.group;
              return (
                <div key={g.group} className={"mnav-grp" + (on ? " open" : "")}>
                  <button type="button" className="mnav-grp-h" onClick={() => setGrp(on ? null : g.group)} aria-expanded={on}>
                    <span className="mnav-ic"><Icon name={(g.group.startsWith("PropFirm") ? "award" : "building") as never} size={18} /></span>
                    {g.group}<i aria-hidden="true">⌄</i>
                  </button>
                  {on ? (
                    <div className="mnav-sub">
                      {g.items.map(([href, label, sub]) => (
                        <Link key={href} href={href} className={"mnav-subitem" + (here(href) ? " on" : "")}>
                          <b>{label}</b><small>{sub}</small>
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}

            <div className="mnav-foot">
              <button type="button" onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent("ta-support", { detail: { tab: "msg" } })); }}><Icon name={"mail" as never} size={16} />聯絡客服</button>
              <Link href="/help"><Icon name={"info" as never} size={16} />常見問題</Link>
              <Link href="/affiliate"><Icon name={"gift" as never} size={16} />折扣碼說明</Link>
            </div>
            <p className="mnav-tip">小技巧：從螢幕左邊往右滑也能打開選單</p>
          </nav>
        </Portal>
      ) : null}
    </>
  );
}
