// 全站背景：灰白藍漸層＋底部多層海浪（視差律動）＋中間幾條流動的波紋線。純 SVG＋CSS，不吃效能。
export default function WaveBackground() {
  return (
    <div className="wave-bg" aria-hidden="true">
      <div className="wave-glow" />
      <svg className="wave-lines" viewBox="0 0 1440 400" preserveAspectRatio="none">
        <path d="M0 200 C180 140 360 260 540 200 S900 140 1080 200 S1260 260 1440 200 S1800 140 1980 200 S2340 260 2520 200 S2700 140 2880 200" />
        <path d="M0 240 C200 190 400 290 600 240 S1000 190 1200 240 S1400 290 1600 240 S2000 190 2200 240 S2600 290 2880 240" />
        <path d="M0 160 C240 120 480 210 720 160 S1200 120 1440 160 S1920 210 2160 160 S2640 120 2880 160" />
      </svg>
      <svg className="waves" viewBox="0 24 150 28" preserveAspectRatio="none">
        <defs><path id="ta-wave" d="M-160 44c30 0 58-18 88-18s58 18 88 18 58-18 88-18 58 18 88 18v44h-352z" /></defs>
        <g className="parallax">
          <use href="#ta-wave" x="48" y="0" fill="rgba(176,192,214,0.5)" />
          <use href="#ta-wave" x="48" y="3" fill="rgba(200,213,230,0.6)" />
          <use href="#ta-wave" x="48" y="5" fill="rgba(168,186,210,0.35)" />
          <use href="#ta-wave" x="48" y="7" fill="rgba(228,234,242,0.95)" />
        </g>
      </svg>
    </div>
  );
}
