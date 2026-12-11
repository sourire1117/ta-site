import { pageMeta } from "@/lib/seo";
import Icon from "@/components/Icon";
import Prefs from "./Prefs";

export const metadata = pageMeta("/settings", "設定", "TA PropFirm 交易助教的顯示與帳戶設定", { noindex: true });

export default function Settings() {
  return (
    <main>
      <div className="hero">
        <div className="wrap">
          <h1>設定</h1>
          <p>依照你的習慣調整網站，設定存在這台裝置上，不用登入也能用</p>
        </div>
      </div>
      <div className="wrap band" style={{ maxWidth: 760 }}>
        <Prefs />
      </div>
    </main>
  );
}
