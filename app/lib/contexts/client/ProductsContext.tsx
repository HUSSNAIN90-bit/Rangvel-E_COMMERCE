"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { fetchProducts } from "../../services/client/fetchProducts";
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
  sort: string;
  setSort: React.Dispatch<React.SetStateAction<string>>;
  tag: string;
  setTag: React.Dispatch<React.SetStateAction<string>>;
  filters: {
    categories: { label: string; count: number }[];
    sizes: { label: string; count: number }[];
    colors: { label: string; count: number; color?: string }[];
    fabrics: { label: string; count: number }[];
    occasions: { label: string; count: number }[];
    priceRange: { min: number; max: number };
  };
  activePriceRange: { min: number | null; max: number | null };
  setActivePriceRange: React.Dispatch<
    React.SetStateAction<{ min: number | null; max: number | null }>
  >;
  selectedSizes: string[];
  setSelectedSizes: React.Dispatch<React.SetStateAction<string[]>>;
  selectedColors: string[];
  setSelectedColors: React.Dispatch<React.SetStateAction<string[]>>;
  selectedFabrics: string[];
  setSelectedFabrics: React.Dispatch<React.SetStateAction<string[]>>;
  availableFilters: {
    categories: { label: string; count: number }[];
    sizes: { label: string; count: number }[];
    colors: { label: string; count: number; color?: string }[];
    fabrics: { label: string; count: number }[];
    priceRange: { min: number; max: number };
  };
  filteredProducts: Product[];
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
  const [sort, setSort] = useState<string>("featured");
  const [tag, setTag] = useState<string>("");
  const [filters, setFilters] = useState({
    categories: [] as { label: string; count: number }[],
    sizes: [] as { label: string; count: number }[],
    colors: [] as { label: string; count: number; color?: string }[],
    fabrics: [] as { label: string; count: number }[],
    occasions: [] as { label: string; count: number }[],
    priceRange: { min: 0, max: 0 },
  });
  const [activePriceRange, setActivePriceRange] = useState<{ min: number | null; max: number | null }>({
    min: null,
    max: null,
  });
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);

  // Configure NProgress once on mount
  useEffect(() => {
    try {
      NProgress.configure({ showSpinner: false, trickleSpeed: 200, minimum: 0.08 });
    } catch {}
  }, []);

  const getProducts = useCallback(async (reset = false) => {
    try {
      NProgress.start(); // Start line
      setLoading(true);

      const currentSkip = reset ? 0 : skip;
      const res = await fetchProducts({
        limit: PAGE_SIZE,
        skip: currentSkip,
        category,
        search,
        minPrice: activePriceRange.min ?? undefined,
        maxPrice: activePriceRange.max ?? undefined,
        sort,
        tag: tag || undefined,
      });
      const newProducts = res.products || [];
      setProducts((prev) => (reset ? newProducts : [...prev, ...newProducts]));
      setSkip(currentSkip + PAGE_SIZE);
      setHasMore(newProducts.length === PAGE_SIZE);

      // Derive filters from response
      try {
        // Categories from backend categoryDetails if present
        const categoriesFromBackend = res.categoryDetails
          ? Object.entries(res.categoryDetails).map(([label, detail]: any) => ({
              label,
              count: Number(detail?.totalStock) || 0,
            }))
          : [];

        // Size counts aggregated across products
        const sizeTotals: Record<string, number> = { S: 0, M: 0, L: 0, XL: 0 };
        for (const p of newProducts) {
          if (Array.isArray(p?.stock)) {
            for (const s of p.stock) {
              const sizes = s?.sizes || {};
              sizeTotals.S += Number(sizes.S) || 0;
              sizeTotals.M += Number(sizes.M) || 0;
              sizeTotals.L += Number(sizes.L) || 0;
              sizeTotals.XL += Number(sizes.XL) || 0;
            }
          }
        }
        const sizes = Object.entries(sizeTotals)
          .filter(([, count]) => count > 0)
          .map(([label, count]) => ({ label, count }));

        // Colors aggregated across products
        const colorTotals: Record<string, number> = {};
        for (const p of newProducts) {
          if (Array.isArray(p?.colors)) {
            for (const c of p.colors) {
              const key = String(c).trim();
              if (!key) continue;
              colorTotals[key] = (colorTotals[key] || 0) + 1;
            }
          }
        }
        const colors = Object.entries(colorTotals)
          .sort((a, b) => b[1] - a[1])
          .map(([label, count]) => ({ label, count }));

        // Fabrics from fabricDetails.material
        const fabricTotals: Record<string, number> = {};
        for (const p of newProducts) {
          const material = p?.fabricDetails?.material || p?.material;
          if (material) {
            const key = String(material).trim();
            if (key) fabricTotals[key] = (fabricTotals[key] || 0) + 1;
          }
        }
        const fabrics = Object.entries(fabricTotals)
          .sort((a, b) => b[1] - a[1])
          .map(([label, count]) => ({ label, count }));

        // Price range
        const prices = newProducts
          .map((p: any) => Number(p?.discountedPrice ?? p?.price))
          .filter((n: number) => Number.isFinite(n));
        const priceRange = {
          min: prices.length ? Math.min(...prices) : 0,
          max: prices.length ? Math.max(...prices) : 0,
        };

        setFilters({
          categories: categoriesFromBackend,
          sizes,
          colors,
          fabrics,
          occasions: [],
          priceRange,
        });
      } catch (e) {
        // ignore derivation errors; keep prior filters
      }
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
      NProgress.done(); // End line
    }
  }, [skip, category, search, activePriceRange, sort, tag]);

  // Apply client-side filtering for grid and available filters
  const filteredProducts = useMemo(() => {
    return products.filter((p: any) => {
      if (category && category !== "all" && p?.category !== category) return false;
      const price = Number(p?.discountedPrice ?? p?.price);
      if (activePriceRange.min != null && Number.isFinite(activePriceRange.min) && price < (activePriceRange.min as number)) return false;
      if (activePriceRange.max != null && Number.isFinite(activePriceRange.max) && price > (activePriceRange.max as number)) return false;
      if (selectedColors.length > 0) {
        const colorsArr = Array.isArray(p?.colors) ? p.colors.map((c: any) => String(c)) : [];
        const hasColor = selectedColors.some((c) => colorsArr.includes(c));
        if (!hasColor) return false;
      }
      if (selectedFabrics.length > 0) {
        const material = p?.fabricDetails?.material || p?.material;
        if (!material || !selectedFabrics.includes(String(material))) return false;
      }
      if (selectedSizes.length > 0) {
        let sizeOk = false;
        if (Array.isArray(p?.stock)) {
          for (const s of p.stock) {
            const sizes = s?.sizes || {};
            for (const sel of selectedSizes) {
              const qty = Number(sizes[sel as keyof typeof sizes]);
              if (qty && qty > 0) {
                sizeOk = true;
                break;
              }
            }
            if (sizeOk) break;
          }
        }
        if (!sizeOk) return false;
      }
      return true;
    });
  }, [products, category, activePriceRange, selectedColors, selectedFabrics, selectedSizes]);

  const availableFilters = useMemo(() => {
    const list = filteredProducts;
    // Categories based on filtered (except category itself) – show total by category
    const categoryTotals: Record<string, number> = {};
    for (const p of products) {
      const label = String(p?.category || "");
      if (!label) continue;
      categoryTotals[label] = (categoryTotals[label] || 0) + 1;
    }
    const categories = Object.entries(categoryTotals).map(([label, count]) => ({ label, count }));

    // Sizes availability
    const sizeTotals: Record<string, number> = { S: 0, M: 0, L: 0, XL: 0 };
    for (const p of list) {
      if (Array.isArray((p as any)?.stock)) {
        for (const s of (p as any).stock) {
          const sizes = s?.sizes || {};
          sizeTotals.S += Number(sizes.S) || 0;
          sizeTotals.M += Number(sizes.M) || 0;
          sizeTotals.L += Number(sizes.L) || 0;
          sizeTotals.XL += Number(sizes.XL) || 0;
        }
      }
    }
    const sizes = Object.entries(sizeTotals)
      .filter(([, count]) => (count as number) > 0)
      .map(([label, count]) => ({ label, count: count as number }));

    // Colors availability
    const colorTotals: Record<string, number> = {};
    for (const p of list) {
      const colorsArr = Array.isArray((p as any)?.colors) ? (p as any).colors : [];
      for (const c of colorsArr) {
        const key = String(c).trim();
        if (key) colorTotals[key] = (colorTotals[key] || 0) + 1;
      }
    }
    const colors = Object.entries(colorTotals)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .map(([label, count]) => ({ label, count: count as number }));

    // Fabrics availability
    const fabricTotals: Record<string, number> = {};
    for (const p of list) {
      const material = (p as any)?.fabricDetails?.material || (p as any)?.material;
      const key = material ? String(material).trim() : "";
      if (key) fabricTotals[key] = (fabricTotals[key] || 0) + 1;
    }
    const fabrics = Object.entries(fabricTotals)
      .sort((a, b) => (b[1] as number) - (a[1] as number))
      .map(([label, count]) => ({ label, count: count as number }));

    // Price range from filtered products
    const prices = list
      .map((p: any) => Number(p?.discountedPrice ?? p?.price))
      .filter((n: number) => Number.isFinite(n));
    const priceRange = {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    };

    return { categories, sizes, colors, fabrics, priceRange };
  }, [filteredProducts, products]);

  return (
    <ProductsContext.Provider
      value={{
        products,
        setProducts,
        setSearch,
        setCategory,
        search,
        category,
        sort,
        setSort,
        getProducts,
        hasMore,
        loading,
        filters,
        activePriceRange,
        setActivePriceRange,
        selectedSizes,
        setSelectedSizes,
        selectedColors,
        setSelectedColors,
        selectedFabrics,
        setSelectedFabrics,
        availableFilters,
        filteredProducts,
        tag,
        setTag,
      }}
    >
      {children}
    </ProductsContext.Provider>
  );
};
