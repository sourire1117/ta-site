// TA 原創小青蛙貼圖（純 SVG）：sleep 睡覺、coffee 喝咖啡、wave 揮手、cheer 歡呼
export type FrogMood = "sleep" | "coffee" | "wave" | "cheer";

export default function Frog({ mood = "wave", size = 40 }: { mood?: FrogMood; size?: number }) {
  const sleep = mood === "sleep";
  return (
    <svg className={`frog frog-${mood}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {/* 身體 */}
      <ellipse cx="32" cy="42" rx="22" ry="17" fill="#8fd694" />
      <ellipse cx="32" cy="46" rx="14" ry="10" fill="#d8f5d2" />
      {/* 眼睛泡泡 */}
      <circle cx="20" cy="24" r="9" fill="#8fd694" />
      <circle cx="44" cy="24" r="9" fill="#8fd694" />
      {sleep ? (
        <>
          <path d="M15 25 q5 4 10 0" stroke="#2c4a33" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M39 25 q5 4 10 0" stroke="#2c4a33" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          {/* 睡帽 */}
          <path d="M10 18 Q30 -4 52 14 Q34 10 10 18Z" fill="#7aa7e8" />
          <circle cx="53" cy="13" r="3.4" fill="#fff" />
        </>
      ) : (
        <>
          <circle cx="20" cy="24" r="5.4" fill="#fff" /><circle cx="44" cy="24" r="5.4" fill="#fff" />
          <circle cx="21" cy="25" r="3" fill="#2c4a33" /><circle cx="45" cy="25" r="3" fill="#2c4a33" />
          <circle cx="22" cy="23.6" r="1" fill="#fff" /><circle cx="46" cy="23.6" r="1" fill="#fff" />
        </>
      )}
      {/* 腮紅與嘴巴 */}
      <ellipse cx="17" cy="36" rx="4" ry="2.4" fill="#f7a6b6" opacity=".8" />
      <ellipse cx="47" cy="36" rx="4" ry="2.4" fill="#f7a6b6" opacity=".8" />
      {sleep ? <ellipse cx="32" cy="37" rx="2.4" ry="1.6" fill="#2c4a33" /> : mood === "cheer" ? <path d="M25 34 q7 9 14 0 z" fill="#2c4a33" /> : <path d="M26 35 q6 5 12 0" stroke="#2c4a33" strokeWidth="2.2" fill="none" strokeLinecap="round" />}
      {/* 手與道具 */}
      {mood === "coffee" ? (
        <g>
          <rect x="40" y="40" width="12" height="11" rx="2.5" fill="#fff" stroke="#c9a27a" strokeWidth="1.6" />
          <path d="M52 43 q4 2 0 5" stroke="#c9a27a" strokeWidth="1.6" fill="none" />
          <path d="M44 37 q-2 -3 0 -5 M48 37 q-2 -3 0 -5" stroke="#c9b8a8" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {mood === "wave" ? <ellipse className="frog-hand" cx="54" cy="34" rx="5" ry="4" fill="#8fd694" /> : null}
      {mood === "cheer" ? (<><ellipse className="frog-hand" cx="9" cy="30" rx="4.5" ry="4" fill="#8fd694" /><ellipse className="frog-hand r" cx="55" cy="30" rx="4.5" ry="4" fill="#8fd694" /></>) : null}
      {sleep ? <g className="frog-z" fill="#7aa7e8" fontWeight="700" fontFamily="sans-serif"><text x="50" y="34" fontSize="9">z</text><text x="55" y="27" fontSize="7">z</text></g> : null}
    </svg>
  );
}
