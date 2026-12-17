import { redirect } from "next/navigation";

// Legacy alias kept so old links keep working; product pages live at /product/[id].
export default function LegacyProductPage() {
  redirect("/collection");
}
