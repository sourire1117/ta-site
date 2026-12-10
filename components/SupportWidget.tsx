"use client";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Icon from "@/components/Icon";
import ContactForm from "@/app/help/ContactForm";
import { FAQ } from "@/lib/faq";
import { supabaseBrowser } from "@/lib/supabase/client";

type Tab = "home" | "msg" | "help";
const ALL = FAQ.flatMap(([g, items]) => items.map(([q, a]) => ({ g, q, a })));

const LINKS: { href: string; label: string; sub: string; icon: string; ext?: boolean }[] = [
  { href: "https://discord.com/users/zhegean1", label: "Discord", sub: "在線秒回", icon: "discord", ext: true },
  { href: "https://www.instagram.com/tradingassistant1/", label: "Instagram", sub: "最新消息", icon: "insta", ext: true },
  { href: "mailto:taansupport@gmail.com", label: "Gmail", sub: "taansupport@gmail.com", icon: "mail" },
  { href: "/help#rules", label: "論壇使用規範", sub: "發文前看一下", icon: "book" },
];

// 右下角客服：首頁（聯絡方式）／訊息（回報表單）／說明（常見問題）
export default function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [q, setQ] = useState("");
  const [openQ, setOpenQ] = useState<string | null>(null);
  const [type, setType] = useState("member");
  const [authed, setAuthed] = useState<boolean | null>(null);
  const path = usePathname();

  useEffect(() => {
    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }) => setAuthed(!!data.user)).catch(() => setAuthed(false));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setAuthed(!!s?.user));
    // 其他地方可以 window.dispatchEvent(new CustomEvent("ta-support", { detail: { tab: "msg", type: "trader" } })) 打開
    const on = (e: Event) => {
      const d = (e as CustomEvent).detail ?? {};
      if (d.type) setType(d.type);
      setTab(d.tab ?? "home");
      setOpen(true);
    };
    window.addEventListener("ta-support", on);
    return () => { sub.subscription.unsubscribe(); window.removeEventListener("ta-support", on); };
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ALL;
    return ALL.filter((x) => (x.q + x.a + x.g).toLowerCase().includes(s));
  }, [q]);

  if (path?.startsWith("/support/")) return null;

  const goHelp = (question?: string) => { setTab("help"); setOpenQ(question ?? null); };

  return (
    <>
      {open ? (
        <div className="sw-panel" role="dialog" aria-label="TA 客服">
          <div className={`sw-body sw-${tab}`}>
            {tab === "home" ? (
              <>
                <div className="sw-hero">
                  <svg className="sw-wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 70 C70 40 130 100 200 70 S330 40 400 66 V120 H0Z" />
                    <path d="M0 88 C80 64 140 112 210 88 S340 62 400 86 V120 H0Z" />
                  </svg>
                  <div className="sw-top">
                    <img src="/brand/ta-sign.webp" alt="TA" className="sw-logo" />
                    <button className="sw-x" onClick={() => setOpen(false)} aria-label="關閉">×</button>
                  </div>
                  <p className="sw-hi">Hi，歡迎來到 TA 客服</p>
                  <h2 className="sw-ask">有什麼可以幫你？</h2>
                </div>
                <div className="sw-cards">
                  <button className="sw-card sw-send" onClick={() => setTab("msg")}>
                    <span><b>寄訊息給我們</b><small>通常 12 小時內回覆</small></span>
                    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l2.5 8.5L3 20.5Zm2.5-8.5H13" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                  </button>
                  <div className="sw-card sw-list">
                    {LINKS.map((l) => (
                      <a key={l.label} href={l.href} target={l.ext ? "_blank" : undefined} rel={l.ext ? "noopener noreferrer" : undefined} onClick={() => !l.ext && l.href.startsWith("/") && setOpen(false)}>
                        <Icon name={l.icon} size={16} />
                        <span><b>{l.label}</b><small>{l.sub}</small></span>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>
                      </a>
                    ))}
                  </div>
                  <div className="sw-card sw-search">
                    <label className="sw-input">
                      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋常見問題" onKeyDown={(e) => e.key === "Enter" && goHelp()} />
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    </label>
                    {(q ? hits : ALL).slice(0, 4).map((x) => (
                      <button key={x.q} className="sw-qrow" onClick={() => goHelp(x.q)}><span>{x.q}</span><span aria-hidden="true">›</span></button>
                    ))}
                    {q && !hits.length ? <p className="sw-empty">找不到相關問題，直接<button className="sw-link" onClick={() => setTab("msg")}>寄訊息給我們</button></p> : null}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="sw-bar">
                  <button className="sw-back" onClick={() => setTab("home")} aria-label="回首頁">‹</button>
                  <b>{tab === "msg" ? "寄訊息給我們" : "常見問題"}</b>
                  <button className="sw-x dark" onClick={() => setOpen(false)} aria-label="關閉">×</button>
                </div>
                {tab === "msg" ? (
                  <div className="sw-pad">
                    {authed ? (
                      <ContactForm key={type} initialType={type} />
                    ) : authed === false ? (
                      <div className="sw-lock">
                        <Icon name="lock" size={22} />
                        <b>登入後才能寄訊息</b>
                        <span>為了避免垃圾訊息，表單只開放給會員。急事可以直接私訊 Discord</span>
                        <button type="button" className="btn pri sm" data-login={path || "/"}>使用 Google 登入</button>
                      </div>
                    ) : <p className="sw-empty">載入中…</p>}
                  </div>
                ) : (
                  <div className="sw-pad">
                    <label className="sw-input">
                      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋常見問題" />
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                    </label>
                    {hits.map((x) => (
                      <details key={x.q} className="sw-faq" open={openQ === x.q} onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && setOpenQ(x.q)}>
                        <summary><small>{x.g}</small>{x.q}</summary>
                        <p>{x.a}</p>
                      </details>
                    ))}
                    {!hits.length ? <p className="sw-empty">找不到相關問題，直接<button className="sw-link" onClick={() => setTab("msg")}>寄訊息給我們</button></p> : null}
                    <a className="sw-more" href="/help" onClick={() => setOpen(false)}>完整說明與使用規範 →</a>
                  </div>
                )}
              </>
            )}
          </div>
          <nav className="sw-nav">
            {([["home", "首頁"], ["msg", "訊息"], ["help", "說明"]] as const).map(([t, l]) => (
              <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
                {t === "home" ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8.5Z" fill={tab === t ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 15c1.6 1.3 4.4 1.3 6 0" fill="none" stroke={tab === t ? "var(--sw-bg)" : "currentColor"} strokeWidth="1.8" strokeLinecap="round" /></svg>
                ) : t === "msg" ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5Z" strokeLinejoin="round" fill={tab === t ? "currentColor" : "none"} /><path d="M8 9.5h8M8 12.5h5" stroke={tab === t ? "var(--sw-bg)" : "currentColor"} strokeLinecap="round" /></svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" fill={tab === t ? "currentColor" : "none"} /><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.6M12 16.6v.1" stroke={tab === t ? "var(--sw-bg)" : "currentColor"} strokeLinecap="round" /></svg>
                )}
                <span>{l}</span>
              </button>
            ))}
          </nav>
        </div>
      ) : null}
      <button className={`sw-fab${open ? " on" : ""}`} onClick={() => setOpen((o) => !o)} aria-label={open ? "關閉客服" : "聯絡我們"} aria-expanded={open}>
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z" fill="currentColor" /><path d="M8 11.5c2.2 2.2 5.8 2.2 8 0" fill="none" stroke="var(--sw-fab)" strokeWidth="2" strokeLinecap="round" /></svg>
        )}
      </button>
    </>
  );
}
