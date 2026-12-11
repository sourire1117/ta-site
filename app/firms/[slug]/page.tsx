import { pageMeta } from "@/lib/seo";
import { FIRMS, FIRMS_UPDATED } from "@/lib/firms";
import FirmDetailView from "./FirmDetailView";
export function generateStaticParams() { return FIRMS.map((f) => ({ slug: f.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = FIRMS.find((x) => x.slug === slug);
  if (!f) return { title: "找不到這家公司 · TA PropFirm 交易助教" };
  return pageMeta(`/firms/${slug}`, `${f.name} 考試規則與帳戶規模`, `${f.name} 的資助考試規則：帳戶規模、價格、獲利目標、回撤、出金條件與 TA 分級${f.code ? `，TA 折扣碼 ${f.code}` : ""}`);
}

export default async function FirmDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <FirmDetailView slug={slug} />;
}
