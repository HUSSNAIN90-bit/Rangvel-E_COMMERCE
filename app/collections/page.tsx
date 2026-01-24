"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Filter, Grid, List, SlidersHorizontal } from "lucide-react";
import { ProductGrid } from "../ui/products/ProductGrid";
import { ProductFilters } from "../ui/products/ProductFilters";

import { ProductSort } from "../ui/products/ProductSort";
import { useProducts } from "../lib/contexts/client/ProductsContext";

export default function CollectionsPage() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const { getProducts, products, sort, setSort } = useProducts();
  const searchParams = useSearchParams();

  const { filters } = useProducts();

  // Sync sort with route param (?filter=new)
  useEffect(() => {
    const filterParam = (searchParams?.get("filter") || "").toLowerCase();
    if (filterParam === "new" && sort !== "newest") {
      setSort("newest");
    } 
  }, [searchParams, sort, setSort]);

  // Filters are derived in context from the fetched products and backend response

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-3xl md:text-4xl font-playfair font-bold text-neutral-900 mb-4">
              Our Collections
            </h1>
            <p className="text-lg text-neutral-600 max-w-2xl">
              Discover our exquisite range of Pakistani ladies&apos; suits, crafted with
              precision and designed to celebrate your unique style.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar - Desktop */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <ProductFilters
              categories={filters.categories}
              sizes={filters.sizes}
              colors={filters.colors}
              fabrics={filters.fabrics}
              occasions={filters.occasions}
              priceRange={filters.priceRange}
            />
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6 bg-white rounded-lg p-4 shadow-luxury">
              {/* Mobile Filter Button */}
              <button
                onClick={() => setIsFilterOpen(true)}
                className="lg:hidden flex items-center space-x-2 text-neutral-700 hover:text-gold-600 transition-colors duration-300"
                type="button"
              >
                <Filter className="h-5 w-5" />
                <span>Filters</span>
              </button>

              {/* Results Count */}
              <div className="text-sm text-neutral-600">
                Showing {products.length} products
              </div>

              <div className="flex items-center space-x-4">
                {/* View Mode Toggle */}
                <div className="hidden sm:flex items-center space-x-2 bg-neutral-100 rounded-lg p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-md transition-colors duration-300 ${
                      viewMode === "grid"
                        ? "bg-white text-gold-600 shadow-sm"
                        : "text-neutral-600 hover:text-neutral-900"
                    }`}
                    type="button"
                  >
                    <Grid className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-md transition-colors duration-300 ${
                      viewMode === "list"
                        ? "bg-white text-gold-600 shadow-sm"
                        : "text-neutral-600 hover:text-neutral-900"
                    }`}
                    type="button"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>

                {/* Sort Dropdown */}
                <ProductSort value={sort} onChange={setSort} />
              </div>
            </div>

            {/* Product Grid */}
            <ProductGrid viewMode={viewMode} />
          </div>
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {isFilterOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsFilterOpen(false)}
          />
          <div className="relative bg-white w-80 h-full overflow-y-auto">
            <div className="p-4 border-b border-neutral-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-neutral-900">Filters</h2>
                <button
                  onClick={() => setIsFilterOpen(false)}
                  className="p-2 hover:bg-neutral-100 rounded-lg transition-colors duration-300"
                  type="button"
                >
                  <SlidersHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>
            <ProductFilters
              categories={filters.categories}
              sizes={filters.sizes}
              colors={filters.colors}
              fabrics={filters.fabrics}
              occasions={filters.occasions}
              priceRange={filters.priceRange}
            />
          </div>
        </div>
      )}
    </div>
  );
}