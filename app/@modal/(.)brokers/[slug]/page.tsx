import DetailModal from "@/components/DetailModal";
import BrokerDetailView from "@/app/brokers/[slug]/BrokerDetailView";

export default async function BrokerModal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DetailModal full={`/brokers/${slug}`}><BrokerDetailView slug={slug} modal /></DetailModal>;
}
