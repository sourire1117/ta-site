import { redirect } from "next/navigation";

// 論壇已併入「交易員社群」
export default function Forum() {
  redirect("/traders#boards");
}
