// app/product/[id]/page.tsx
import ProductPageClient from "./ProductPageClient";

export default async function ProductPage({ params }: { params: { id: string } }) {
  const awaitedParams = await params;
  return <ProductPageClient id={awaitedParams.id} />;
}
