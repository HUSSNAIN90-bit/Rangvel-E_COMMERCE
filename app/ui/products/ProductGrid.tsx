
"use client";

import React, { FC, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ProductCard } from "./ProductCard";
import ProductComponent from "../product/PorductComponent";
import { useProducts } from "../../lib/contexts/client/ProductsContext";

interface ProductGridProps {
  viewMode: "grid" | "list";
}

export const ProductGrid: FC<ProductGridProps> = ({ viewMode }) => {
  const { filteredProducts, loading, category, search, sort, getProducts, tag, setTag } = useProducts();
  const searchParams = useSearchParams();

  // Read filter param from route and set tag
  // Map "new" to "new-arrivals" for backend compatibility
  useEffect(() => {
    const filterParam = searchParams?.get("filter") || "";
    const mappedTag = filterParam === "new" ? "new-arrivals" : filterParam;
    if (mappedTag && mappedTag !== tag) {
      setTag(mappedTag);
    } else if (!mappedTag && tag) {
      setTag("");
    }
  }, [searchParams, tag, setTag]);

  // Refetch products when filters in context change
  useEffect(() => {
    getProducts(true);
  }, [category, search, sort, tag, getProducts]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-600"></div>
      </div>
    );
  }

  if (!filteredProducts || filteredProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-neutral-600 text-lg">No products found</p>
      </div>
    );
  }

  return (
    <div
      className={`grid gap-6 ${
        viewMode === "grid"
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1"
      }`}
    >
      {filteredProducts.map((product, index) => (
        <motion.div
          key={product._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <ProductComponent  product={product} index={index} />
        </motion.div>
      ))}
    </div>
  );
};