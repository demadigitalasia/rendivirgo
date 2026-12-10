import type { Metadata } from "next";
import { WholesaleRoutes } from "@/components/wholesale-routes";
import { getProducts } from "@/lib/storefront";
export const metadata: Metadata = { title: "Wholesale — Finished Products & Rough Materials | RENDI VIRGO", description: "Choose finished wholesale products for approved buyers or explore bulk rough materials without an account." };
export default async function WholesalePage() {
  const { products } = await getProducts({ category: "cabochons", pageSize: 3 });
  const photos = products.flatMap((product) => product.images[0] ? [{ src: product.images[0], alt: product.name }] : []);
  return <WholesaleRoutes finishedPhotos={photos} />;
}
