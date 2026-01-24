"use client";

import React, { createContext, useContext, useState } from "react";
import { fetchProducts } from "../../services/admin/fetchProducts";
import NProgress from "nprogress";

type Product = any;

type ProductsContextType = {
  products: Product[];
  getProducts: (reset?: boolean) => Promise<void>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  hasMore: boolean;
  loading: boolean;
  search: string;
  setCategory: React.Dispatch<React.SetStateAction<string>>;
  category: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
};

export const ProductsContext = createContext<ProductsContextType | null>(null);

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context)
    throw new Error("useProducts must be used within a ProductsProvider");
  return context;
};

const PAGE_SIZE = 20;

export const ProductsProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const getProducts = async (reset = false) => {
    try {
      NProgress.start(); // Start line
      setLoading(true);

      const currentSkip = reset ? 0 : skip;
      const res = await fetchProducts({
        limit: PAGE_SIZE,
        skip: currentSkip,
        category,
        search,
      });
      const newProducts = res.products || [];
      setProducts((prev) => (reset ? newProducts : [...prev, ...newProducts]));
      setSkip(currentSkip + PAGE_SIZE);
      setHasMore(newProducts.length === PAGE_SIZE);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
      NProgress.done(); // End line
    }
  };

  return (
    <ProductsContext.Provider
      value={{
        products,
        setProducts,
        setSearch,
        setCategory,
        search,
        category,
        getProducts,
        hasMore,
        loading,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
};
