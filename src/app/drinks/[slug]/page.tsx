import React from "react";
import { notFound } from "next/navigation";
import { fetchProductBySlug, listProducts } from "@/lib/data/products";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    notFound();
  }
  const all = await listProducts(false);
  const related = all.filter((p) => p.slug !== product.slug).slice(0, 3);

  return <ProductDetailClient product={product} related={related} />;
}
