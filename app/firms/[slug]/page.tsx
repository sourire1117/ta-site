import { FIRMS, FIRMS_UPDATED } from "@/lib/firms";
import FirmDetailView from "./FirmDetailView";
export function generateStaticParams() { return FIRMS.map((f) => ({ slug: f.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = FIRMS.find((x) => x.slug === slug);
  return { title: f ? `${f.name} 考試規則與帳戶規模 · TA PropFirm 交易助教` : "找不到" };
}

export default async function FirmDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <FirmDetailView slug={slug} />;
}
