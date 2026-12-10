import { decodeLinks, linkHref, LINK_KEYS, LINK_LABEL } from "@/lib/contact";

// 交易員聯絡方式：每個平台一顆小按鈕（Discord 沒有公開網址，只顯示帳號）
const IC: Record<string, React.ReactNode> = {
  dc: <path d="M20 4.6A18 18 0 0 0 15.6 3l-.6 1.2a16 16 0 0 0-6 0L8.4 3A18 18 0 0 0 4 4.6C1.3 8.7.6 12.6 1 16.5A18 18 0 0 0 6.4 19l1.1-1.8a11 11 0 0 1-1.8-.9l.4-.3a12.8 12.8 0 0 0 11.8 0l.4.3a11 11 0 0 1-1.8.9l1.1 1.8a18 18 0 0 0 5.4-2.5c.5-4.6-.7-8.5-3-11.9ZM8.7 14.2c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2Zm6.6 0c-1 0-1.9-1-1.9-2.2s.8-2.2 1.9-2.2 1.9 1 1.9 2.2-.8 2.2-1.9 2.2Z" fill="currentColor" />,
  tg: <path d="M21.5 3.5 2.8 10.7c-1 .4-1 1.5 0 1.8l4.7 1.5 1.8 5.6c.2.7 1.1.9 1.6.4l2.6-2.4 4.9 3.6c.6.4 1.4.1 1.6-.6l3.2-15.2c.2-1-.7-1.8-1.7-1.9ZM9.6 14.3l-.4 4 -1.5-4.8 10.5-6.6-8.6 7.4Z" fill="currentColor" />,
  ig: <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" /></>,
  x: <path d="M17.8 3h3.3l-7.2 8.2L22.4 21h-6.6l-5.2-6.8L4.6 21H1.3l7.7-8.8L1 3h6.8l4.7 6.2L17.8 3Zm-1.2 16h1.8L6.9 4.9H5L16.6 19Z" fill="currentColor" />,
  web: <><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" fill="none" stroke="currentColor" strokeWidth="2" /></>,
};

export default function ContactLinks({ contact, empty = "未提供聯絡方式" }: { contact: string | null | undefined; empty?: string }) {
  const l = decodeLinks(contact);
  const items = LINK_KEYS.filter((k) => l[k]);
  if (!items.length && !l.other) return <span className="mut">{empty}</span>;
  return (
    <div className="clinks">
      {items.map((k) => {
        const v = l[k]!, href = linkHref(k, v);
        const inner = <><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">{IC[k]}</svg><span className="clinks-l">{LINK_LABEL[k]}</span><b>{k === "web" ? v.replace(/\/$/, "") : k === "dc" ? v : "@" + v}</b></>;
        return href ? <a key={k} className={"clink c-" + k} href={href} target="_blank" rel="noopener noreferrer nofollow">{inner}</a> : <span key={k} className={"clink c-" + k}>{inner}</span>;
      })}
      {l.other ? <span className="clink c-other"><b>{l.other}</b></span> : null}
    </div>
  );
}
