"use client";
import Icon from "@/components/Icon";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveIntro } from "../actions";
import AvatarUpload from "@/components/AvatarUpload";
import { decodeLinks, encodeLinks, LINK_KEYS, LINK_LABEL, type Links } from "@/lib/contact";

const PH: Record<string, string> = { dc: "Discord 帳號，例如 abc123", tg: "Telegram 帳號，例如 @abc", ig: "Instagram 帳號，例如 @abc", x: "X 帳號，例如 @abc", web: "網址，例如 abc.com" };

type Init = { id?: number; name: string; contact: string; markets: string[]; firms: string[]; title: string; body: string; avatar: string | null; customAvatar?: boolean };

function TagPicker({ label, hint, options, value, onChange, max, suggest = [] }: { label: string; hint: string; options: string[]; value: string[]; onChange: (v: string[]) => void; max: number; suggest?: string[] }) {
  const [custom, setCustom] = useState("");
  const toggle = (t: string) => onChange(value.includes(t) ? value.filter((x) => x !== t) : value.length < max ? [...value, t] : value);
  const add = () => { const t = custom.trim(); if (t && !value.includes(t) && value.length < max) onChange([...value, t]); setCustom(""); };
  const all = [...options, ...value.filter((v) => !options.includes(v))];
  return (
    <fieldset className="pf-field">
      <legend>{label}</legend>
      <p className="mut" style={{ margin: "0 0 10px", fontSize: 13 }}>{hint}</p>
      <div className="chips">
        {all.map((t) => <button key={t} type="button" className={"chip" + (value.includes(t) ? " on" : "")} aria-pressed={value.includes(t)} onClick={() => toggle(t)}>{value.includes(t) ? "✓ " : ""}{t}</button>)}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 10, maxWidth: 360 }}>
        <input list={suggest.length ? `dl-${label}` : undefined} value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} placeholder="其他（自己輸入）" maxLength={24} aria-label={`${label}：自己輸入`} />
        <button type="button" className="btn sm light" onClick={add} disabled={!custom.trim()}>加入</button>
        {suggest.length ? <datalist id={`dl-${label}`}>{suggest.map((s) => <option key={s} value={s} />)}</datalist> : null}
      </div>
    </fieldset>
  );
}

// 只先顯示華語圈最常見的幾家，其他讓交易員自己輸入
const POPULAR = ["FTMO", "Topstep", "Lucid Trading", "Apex", "The5ers", "FundedNext", "Tradeify", "Fintokei"];

export default function IntroForm({ init, markets, firms, onCancel, onSaved }: { init: Init; markets: string[]; firms: string[]; onCancel?: () => void; onSaved?: () => void }) {
  const router = useRouter();
  const [f, setF] = useState(init);
  const [links, setLinks] = useState<Links>(() => { const l = decodeLinks(init.contact); return l.other ? { ...l, dc: l.dc ?? "" } : l; });
  const legacy = decodeLinks(init.contact).other;
  const encoded = encodeLinks(links);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  const set = <K extends keyof Init>(k: K, v: Init[K]) => setF((o) => ({ ...o, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    start(async () => {
      if (encoded.length > 120) return setErr("聯絡方式總長度太長，請縮短網址或帳號");
      const r = await saveIntro({ id: f.id, name: f.name, contact: encoded || (legacy ?? ""), markets: f.markets, firms: f.firms, title: f.title, body: f.body });
      if ("error" in r && r.error) return setErr(r.error);
      if (onSaved) { onSaved(); router.refresh(); } else if ("id" in r && r.id) router.push(`/traders/post/${r.id}`);
    });
  };
  return (
    <form onSubmit={submit} className="pf-form">
      <section className="card pf-block">
        <h2><Icon name="user" size={18} className="ic-in" />基本資料</h2>
        <div className="pf-who">
          <AvatarUpload current={f.avatar} name={f.name} custom={!!f.customAvatar} size={88} />
          <div style={{ display: "grid", gap: 10, flex: 1, minWidth: 220 }}>
            <label className="pf-label">名字<input value={f.name} onChange={(e) => set("name", e.target.value)} maxLength={40} required placeholder="大家怎麼稱呼你" /></label>
          </div>
        </div>
        <fieldset className="pf-field" style={{ marginTop: 14 }}>
          <legend>聯絡方式（都可以不填）</legend>
          <div className="pf-links">
            {LINK_KEYS.map((k) => (
              <label key={k} className="pf-label">{LINK_LABEL[k]}<input value={links[k] ?? ""} onChange={(e) => setLinks((o) => ({ ...o, [k]: e.target.value }))} maxLength={60} placeholder={PH[k]} /></label>
            ))}
          </div>
          {legacy && !encoded ? <p className="mut" style={{ fontSize: 12, margin: "6px 0 0" }}>舊的聯絡方式：{legacy}（填了上面任何一欄就會換成新格式）</p> : null}
        </fieldset>
        <p className="mut" style={{ margin: "8px 0 0", fontSize: 12 }}>點頭像可以更換照片（自動裁成正方形）。聯絡方式會公開在自我介紹頁，帳號前面的 @ 可打可不打</p>
      </section>

      <section className="card pf-block">
        <h2><Icon name="target" size={18} className="ic-in" />主要交易</h2>
        <TagPicker label="主要交易的商品" hint="可以多選，最多 12 個" options={markets} value={f.markets} onChange={(v) => set("markets", v)} max={12} />
      </section>

      <section className="card pf-block">
        <h2><Icon name="trophy" size={18} className="ic-in" />考試資助</h2>
        <TagPicker label="考過、出金過的 PropFirm" hint="先列出最常見的幾家，其他的在下面輸入（會跳出建議）" options={POPULAR.filter((x) => firms.includes(x) || true)} suggest={firms} value={f.firms} onChange={(v) => set("firms", v)} max={16} />
      </section>

      <section className="card pf-block">
        <h2><Icon name="pen" size={18} className="ic-in" />自我介紹</h2>
        <label className="pf-label">一句話介紹<input value={f.title} onChange={(e) => set("title", e.target.value)} maxLength={80} required placeholder="例如：專做黃金的全職交易員，FTMO 出金 3 次" /></label>
        <label className="pf-label" style={{ marginTop: 12 }}>介紹內文（可不填）
          <textarea value={f.body} onChange={(e) => set("body", e.target.value)} maxLength={5000} rows={10} placeholder={"例如：\n・交易幾年、怎麼開始的\n・你的交易風格與風控習慣\n・考試與出金的經驗\n・想對新手說的話"} />
        </label>
        <span className="mut" style={{ fontSize: 12, float: "right" }}>{f.body.length} / 5000</span>
      </section>

      {err ? <p role="alert" style={{ color: "var(--neg)", margin: 0 }}>{err}</p> : null}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="btn pri" disabled={pending}>{pending ? "儲存中…" : f.id ? "儲存修改" : "發布自我介紹"}</button>
        <button type="button" className="btn light" onClick={() => (onCancel ? onCancel() : router.back())}>取消</button>
      </div>
    </form>
  );
}
