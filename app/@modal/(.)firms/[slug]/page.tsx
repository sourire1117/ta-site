import DetailModal from "@/components/DetailModal";
import FirmDetailView from "@/app/firms/[slug]/FirmDetailView";

// 在列表頁點「看詳細規則」：不換頁，直接在原頁跳出
export default async function FirmModal({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DetailModal full={`/firms/${slug}`}><FirmDetailView slug={slug} modal /></DetailModal>;
}
