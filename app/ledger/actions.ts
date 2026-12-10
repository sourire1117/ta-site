"use server";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { CATEGORIES, TYPES, signed, typeOk, type Category, type RecType } from "@/lib/constants";

export type NewRec = { date: string; company: string; category: Category; type: RecType; amount: number; account_size?: string; note?: string };

function clean(r: NewRec) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date)) throw new Error("日期格式錯誤");
  if (!CATEGORIES.includes(r.category)) throw new Error("總分類錯誤");
  if (!TYPES.includes(r.type)) throw new Error("類型錯誤");
  if (!typeOk(r.category, r.type)) throw new Error(`「${r.category}」不能選「${r.type}」（PropFirm 考試沒有餘額，餘額只用在券商 Live）`);
  const company = String(r.company || "").trim().slice(0, 80);
  if (!company) throw new Error("請填公司");
  const n = Number(r.amount);
  if (!Number.isFinite(n) || Math.abs(n) > 10_000_000) throw new Error("金額錯誤");
  return {
    date: r.date,
    company,
    category: r.category,
    type: r.type,
    // 負數代表反方向（例如訂閱費退款），其餘照類型決定正負
    usd: signed(r.type, Math.abs(n)) * (n < 0 ? -1 : 1),
    account_size: r.account_size?.slice(0, 40) || null,
    note: r.note?.slice(0, 200) || null,
  };
}

export async function addRecords(rows: NewRec[]) {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "請先登入" };
  try {
    const clean_rows = rows.slice(0, 200).map(clean);
    const { error } = await supabase.from("records").insert(clean_rows);
    if (error) return { error: error.message };
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/ledger");
  return { ok: true };
}

export async function deleteRecord(id: string) {
  const supabase = await supabaseServer();
  const { error } = await supabase.from("records").delete().eq("id", id);
  revalidatePath("/ledger");
  return error ? { error: error.message } : { ok: true };
}

export async function deleteRecords(ids: string[]) {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "請先登入" };
  const list = ids.filter((x) => typeof x === "string").slice(0, 500);
  if (!list.length) return { ok: true };
  const { error } = await supabase.from("records").delete().in("id", list);
  revalidatePath("/ledger");
  return error ? { error: error.message } : { ok: true, n: list.length };
}

// 編輯一筆：日期、公司、分類、類型、金額、規模、備註都可以改
export async function updateRecord(id: string, r: NewRec) {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "請先登入" };
  if (typeof id !== "string" || !id) return { error: "找不到這筆紀錄" };
  try {
    const row = clean(r);
    const { error } = await supabase.from("records").update(row).eq("id", id);
    if (error) return { error: error.message };
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/ledger");
  return { ok: true };
}
