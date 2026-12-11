import { pageMeta } from "@/lib/seo";
import { BROKERS } from "@/lib/brokers";
import BrokerDetailView from "./BrokerDetailView";
export function generateStaticParams() { return BROKERS.map((b) => ({ slug: b.logo })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BROKERS.find((x) => x.logo === slug);
  if (!b) return { title: "找不到 · TA PropFirm 交易助教" };
  return pageMeta(`/brokers/${slug}`, `${b.name} 整理`, `${b.name}：${b.intro ?? "評價、分級與優缺點整理"}${b.partner ? "，含 TA 專屬優惠" : ""}`);
}

export default async function BrokerDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BrokerDetailView slug={slug} />;
}
