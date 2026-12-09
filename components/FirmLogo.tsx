// PropFirm logo：有 PNG 用 PNG，還沒有的用名字縮寫做成彩色圓角方塊
import type { Firm } from "@/lib/firms";

const COLORS = ["#4f7fd9", "#2f9e7a", "#d9822b", "#8a5cd6", "#d0525f", "#1f8f9f", "#5b6fb8", "#b0782f"];
const initials = (n: string) => {
  const w = n.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : n.slice(0, 2)).toUpperCase();
};

export default function FirmLogo({ firm, size }: { firm: Pick<Firm, "name" | "logo">; size?: number }) {
  const st = size ? { width: size, height: size } : undefined;
  if (firm.logo) return <div className="mono" style={st}><img src={`/logos/${firm.logo}.png`} alt={`${firm.name} logo`} /></div>;
  const c = COLORS[[...firm.name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % COLORS.length];
  return (
    <div className="mono mono-txt" style={{ ...st, background: `linear-gradient(135deg, ${c}, ${c}cc)` }} aria-label={`${firm.name}`}>
      {initials(firm.name)}
    </div>
  );
}
