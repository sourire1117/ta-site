import { BROKERS } from "@/lib/brokers";
import BrokerDetailView from "./BrokerDetailView";
export function generateStaticParams() { return BROKERS.map((b) => ({ slug: b.logo })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BROKERS.find((x) => x.logo === slug);
  return { title: b ? `${b.name} 整理 · TA PropFirm 交易助教` : "找不到" };
}

export default async function BrokerDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BrokerDetailView slug={slug} />;
}
