"use client";

import React, { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import ProductInfo from "@/app/ui/product/ProductInfo";
import ProductImageGallery from "@/app/ui/product/ProductImageGallery";
import { getProductById } from "@/app/lib/services/client/fetchProducts";
import { useCartStore } from "@/app/lib/cartStore";
import ProductTabs from "@/app/ui/product/ProductTabs";

interface ProductPageClientProps {
  id: string;
}

const ProductPageClient = ({ id }: ProductPageClientProps) => {
  const [product, setProduct] = useState<any>(null);
  // derive cart combos from the reactive cart store so UI updates immediately
  const cartItems = useCartStore((s) => s.items);
  const cartCombos = cartItems.map((it: any) => ({
    color: it.color || "Default",
    size: it.size,
    quantity: it.quantity,
    itemId: it._id,
    productId:
      it.productId && typeof it.productId === "object"
        ? it.productId._id || it.productId.id || undefined
        : it.productId,
  }));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await getProductById(id);
        if (!res.product) return notFound();
        const p = res.product;

        // Map colors to { name, value }
        const colors = Array.isArray(p.colors)
          ? p.colors.map((c: string) => ({
              name: c,
              value: "#ccc", // or use a color map if you have one
            }))
          : [];

        // Build stockMap: { [color]: { [size]: count } }
        let stockMap: Record<string, Record<string, number>> = {};
        let allSizes: string[] = [];
        if (Array.isArray(p.stock)) {
          p.stock.forEach((s: any) => {
            const color = s.color || "Default";
            if (!stockMap[color]) stockMap[color] = {};
            Object.entries(s.sizes || {}).forEach(([size, count]) => {
              stockMap[color][size] = count as number;
              if (!allSizes.includes(size)) allSizes.push(size);
            });
          });
        } else {
          // fallback
          allSizes = ["S", "M", "L", "XL"];
          stockMap = { Default: { S: 0, M: 0, L: 0, XL: 0 } };
        }

        setProduct({
          ...p,
          colors,
          stockMap,
          images: Array.isArray(p.images) ? p.images : [],
        });
      } catch (err) {
        console.error(err);
        notFound();
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <span>Loading...</span>
      </div>
    );
  }

  if (!product || !product.images || !product.stockMap) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <span>Product data is incomplete or not found.</span>
      </div>
    );
  }

  const productOutOfStock = !product.inStock || product.stockCount === 0;

  const isColorOutOfStock = (colorName: string) => {
  const sizes = product?.stockMap?.[colorName] || {};
  return Object.values(sizes).every((count) => count === 0);
  };

  const isSizeOutOfStock = (colorName: string, size: string) =>
  (product?.stockMap?.[colorName]?.[size] ?? 0) === 0;

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <ProductImageGallery images={product.images} />
          <ProductInfo
            product={product}
            stockMap={product.stockMap}
            cartCombos={cartCombos}
          />
        </div>
        <ProductTabs product={product} />
      </div>
    </div>
  );
};

export default ProductPageClient;
