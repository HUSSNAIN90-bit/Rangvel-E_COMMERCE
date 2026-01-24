"use client";

import React, { useState, useEffect, useRef, startTransition } from "react";
import { useProducts } from "../../lib/contexts/client/ProductsContext";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp, X } from "lucide-react";

type FilterOption = {
  label: string;
  count: number;
  color?: string;
};

type FilterCategory = {
  title: string;
  options: FilterOption[];
};

interface ProductFiltersProps {
  categories: { label: string; count: number }[];
  sizes: { label: string; count: number }[];
  colors: { label: string; count: number; color?: string }[];
  fabrics: { label: string; count: number }[];
  occasions: { label: string; count: number }[];
  priceRange: { min: number; max: number };
}

function arrayToParam(array: string[] | undefined) {
  if (!array || array.length === 0) return undefined;
  return array.join(",");
}

function paramToArray(param: string | null) {
  if (!param) return [];
  return param.split(",");
}

export const ProductFilters = ({
  categories = [],
  sizes = [],
  colors = [],
  fabrics = [],
  occasions = [],
  priceRange = { min: 0, max: 0 },
}: ProductFiltersProps) => {
  const {
    activePriceRange,
    setActivePriceRange,
    availableFilters,
    selectedSizes,
    setSelectedSizes,
    selectedColors,
    setSelectedColors,
    selectedFabrics,
    setSelectedFabrics,
    setCategory,
    category,
  } = useProducts();

  // New stuff for URLs
  const router = useRouter();
  const searchParams = useSearchParams();
  const isInitialized = useRef(false);

  // Build initial selected filters from query params
  useEffect(() => {
    // Only initialize once on mount to avoid updating during render
    if (isInitialized.current) return;
    
    // Restore state from URL params on load.
    const catParam = searchParams.get("category");
    const sizeParam = searchParams.get("size");
    const colorParam = searchParams.get("color");
    const fabricParam = searchParams.get("fabric");
    const minP = searchParams.get("minPrice");
    const maxP = searchParams.get("maxPrice");

    // Batch all state updates together using startTransition to avoid render conflicts
    // This ensures updates happen in a non-blocking way and don't cause render conflicts
    startTransition(() => {
      setSelectedFilters((prev) => ({
        ...prev,
        Category: catParam ? [catParam] : [],
        Size: sizeParam ? paramToArray(sizeParam) : [],
        Color: colorParam ? paramToArray(colorParam) : [],
        Fabric: fabricParam ? paramToArray(fabricParam) : [],
      }));

      if (catParam) setCategory(catParam);
      if (sizeParam) setSelectedSizes(paramToArray(sizeParam));
      if (colorParam) setSelectedColors(paramToArray(colorParam));
      if (fabricParam) setSelectedFabrics(paramToArray(fabricParam));
      if (minP || maxP) {
        setActivePriceRange({
          min: minP ? Number(minP) : null,
          max: maxP ? Number(maxP) : null,
        });
        setMinPrice(minP ?? "");
        setMaxPrice(maxP ?? "");
      }
      
      isInitialized.current = true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [expandedSections, setExpandedSections] = useState<string[]>([
    "Category",
    "Price Range",
  ]);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [minPrice, setMinPrice] = useState<string>(activePriceRange.min != null ? String(activePriceRange.min) : "");
  const [maxPrice, setMaxPrice] = useState<string>(activePriceRange.max != null ? String(activePriceRange.max) : "");

  // Update URL with all active filters
  const updateURLParams = (newFilters: Record<string, string[]>, newMinPrice?: string, newMaxPrice?: string) => {
    const sp = new URLSearchParams(searchParams.toString());

    // Update or remove parameters
    if (newFilters.Category && newFilters.Category.length > 0) {
      sp.set("category", newFilters.Category[0]);
    } else {
      sp.delete("category");
    }
    if (newFilters.Size && newFilters.Size.length > 0) {
      sp.set("size", newFilters.Size.join(","));
    } else {
      sp.delete("size");
    }
    if (newFilters.Color && newFilters.Color.length > 0) {
      sp.set("color", newFilters.Color.join(","));
    } else {
      sp.delete("color");
    }
    if (newFilters.Fabric && newFilters.Fabric.length > 0) {
      sp.set("fabric", newFilters.Fabric.join(","));
    } else {
      sp.delete("fabric");
    }

    // Price params
    if (newMinPrice && newMinPrice !== "") {
      sp.set("minPrice", newMinPrice);
    } else {
      sp.delete("minPrice");
    }
    if (newMaxPrice && newMaxPrice !== "") {
      sp.set("maxPrice", newMaxPrice);
    } else {
      sp.delete("maxPrice");
    }

    router.replace(`?${sp.toString()}`);
  };

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title]
    );
  };

  const handleFilterChange = (categoryKey: string, option: string) => {
    setSelectedFilters((prev) => {
      const categoryFilters = prev[categoryKey] || [];
      const isSelected = categoryFilters.includes(option);

      const updatedFilters = {
        ...prev,
        [categoryKey]: isSelected
          ? categoryFilters.filter((f) => f !== option)
          : [...categoryFilters, option],
      };

      // Sync into global selection buckets
      if (categoryKey === "Size") {
        setSelectedSizes((prev) =>
          prev.includes(option) ? prev.filter((s) => s !== option) : [...prev, option]
        );
      } else if (categoryKey === "Color") {
        setSelectedColors((prev) =>
          prev.includes(option) ? prev.filter((c) => c !== option) : [...prev, option]
        );
      } else if (categoryKey === "Fabric") {
        setSelectedFabrics((prev) =>
          prev.includes(option) ? prev.filter((f) => f !== option) : [...prev, option]
        );
      } else if (categoryKey === "Category") {
        // For single-select behavior; keep first selected as primary category
        setCategory(option);
        updatedFilters["Category"] = [option];
      }

      // Update URL params for filters
      updateURLParams(updatedFilters, minPrice, maxPrice);

      return updatedFilters;
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({});
    setMinPrice("");
    setMaxPrice("");
    setSelectedSizes([]);
    setSelectedColors([]);
    setSelectedFabrics([]);
    setActivePriceRange({ min: null, max: null });
    setCategory("all");
    // Remove params from URL
    router.replace("?");
  };

  const getSelectedCount = () => {
    return Object.values(selectedFilters).flat().length;
  };

  const handleMinPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMinPrice(e.target.value);
  };

  const handleMaxPriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMaxPrice(e.target.value);
  };

  const handleApplyRange = () => {
    const min = minPrice === "" ? null : Number(minPrice);
    const max = maxPrice === "" ? null : Number(maxPrice);
    setActivePriceRange({ min: Number.isFinite(min as number) ? (min as number) : null, max: Number.isFinite(max as number) ? (max as number) : null });
    // Update URL for range when applied
    updateURLParams(selectedFilters, minPrice, maxPrice);
  };

  const handleSelectAll = (categoryKey: "Size" | "Color" | "Fabric") => {
    let all: string[] = [];
    if (categoryKey === "Size") {
      all = (availableFilters.sizes.length > 0 ? availableFilters.sizes : sizes).map((o) => o.label);
      setSelectedSizes(all);
    } else if (categoryKey === "Color") {
      all = (availableFilters.colors.length > 0 ? availableFilters.colors : colors).map((o) => o.label);
      setSelectedColors(all);
    } else if (categoryKey === "Fabric") {
      all = (availableFilters.fabrics.length > 0 ? availableFilters.fabrics : fabrics).map((o) => o.label);
      setSelectedFabrics(all);
    }
    setSelectedFilters((prev) => {
      const updated = { ...prev, [categoryKey]: all };
      updateURLParams(updated, minPrice, maxPrice);
      return updated;
    });
  };

  const handleClearSection = (categoryKey: "Category" | "Size" | "Color" | "Fabric") => {
    if (categoryKey === "Category") {
      setCategory("all");
      setSelectedFilters((prev) => {
        const updated = { ...prev, Category: [] };
        updateURLParams(updated, minPrice, maxPrice);
        return updated;
      });
      return;
    }
    if (categoryKey === "Size") {
      setSelectedSizes([]);
    } else if (categoryKey === "Color") {
      setSelectedColors([]);
    } else if (categoryKey === "Fabric") {
      setSelectedFabrics([]);
    }
    setSelectedFilters((prev) => {
      const updated = { ...prev, [categoryKey]: [] };
      updateURLParams(updated, minPrice, maxPrice);
      return updated;
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-luxury p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-neutral-900">Filters</h2>
        {getSelectedCount() > 0 && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center space-x-1"
            type="button"
          >
            <X className="h-4 w-4" />
            <span>Clear All ({getSelectedCount()})</span>
          </button>
        )}
      </div>

      <div className="space-y-6">
        {/* Category Filter */}
        <div className="border-b border-neutral-200 pb-6">
          <button
            onClick={() => toggleSection("Category")}
            className="flex items-center justify-between w-full text-left"
            type="button"
          >
            <h3 className="font-semibold text-neutral-900">Category</h3>
            {expandedSections.includes("Category") ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" />
            )}
          </button>
          <motion.div
            initial={false}
            animate={{
              height: expandedSections.includes("Category") ? "auto" : 0,
              opacity: expandedSections.includes("Category") ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3">
              {(availableFilters.categories.length > 0 ? availableFilters.categories : categories).map((option) => (
                <label
                  key={option.label}
                  className="flex items-center space-x-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={category === option.label}
                    onChange={() => handleFilterChange("Category", option.label)}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 border-2 rounded transition-all duration-300 ${
                      (selectedFilters["Category"]?.includes(option.label) || category === option.label)
                        ? "bg-gold-500 border-gold-500"
                        : "border-neutral-300 group-hover:border-gold-400"
                    }`}
                  >
                    {(selectedFilters["Category"]?.includes(option.label) || category === option.label) && (
                      <svg
                        className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                    {option.label}
                  </span>
                  <span className="text-xs text-neutral-500">({option.count})</span>
                </label>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Size Filter */}
        <div className="border-b border-neutral-200 pb-6">
          <button
            onClick={() => toggleSection("Size")}
            className="flex items-center justify-between w-full text-left"
            type="button"
          >
            <h3 className="font-semibold text-neutral-900">Size</h3>
            {expandedSections.includes("Size") ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" />
            )}
          </button>
          <motion.div
            initial={false}
            animate={{
              height: expandedSections.includes("Size") ? "auto" : 0,
              opacity: expandedSections.includes("Size") ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3">
              {(availableFilters.sizes.length > 0 ? availableFilters.sizes : sizes).map((option) => (
                <label
                  key={option.label}
                  className="flex items-center space-x-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={selectedSizes.includes(option.label)}
                    onChange={() => handleFilterChange("Size", option.label)}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 border-2 rounded transition-all duration-300 ${
                      selectedFilters["Size"]?.includes(option.label)
                        ? "bg-gold-500 border-gold-500"
                        : "border-neutral-300 group-hover:border-gold-400"
                    }`}
                  >
                    {selectedFilters["Size"]?.includes(option.label) && (
                      <svg
                        className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                    {option.label}
                  </span>
                  <span className="text-xs text-neutral-500">({option.count})</span>
                </label>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Color Filter */}
        <div className="border-b border-neutral-200 pb-6">
          <button
            onClick={() => toggleSection("Color")}
            className="flex items-center justify-between w-full text-left"
            type="button"
          >
            <h3 className="font-semibold text-neutral-900">Color</h3>
            {expandedSections.includes("Color") ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" />
            )}
          </button>
          <motion.div
            initial={false}
            animate={{
              height: expandedSections.includes("Color") ? "auto" : 0,
              opacity: expandedSections.includes("Color") ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3">
              {(availableFilters.colors.length > 0 ? availableFilters.colors : colors).map((option) => (
                <label
                  key={option.label}
                  className="flex items-center space-x-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={selectedColors.includes(option.label)}
                    onChange={() => handleFilterChange("Color", option.label)}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 border-2 rounded transition-all duration-300 ${
                      selectedFilters["Color"]?.includes(option.label)
                        ? "bg-gold-500 border-gold-500"
                        : "border-neutral-300 group-hover:border-gold-400"
                    }`}
                  >
                    {selectedFilters["Color"]?.includes(option.label) && (
                      <svg
                        className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  {option.color && (
                    <div
                      className="w-4 h-4 rounded-full border border-neutral-300"
                      style={{ backgroundColor: option.color }}
                    />
                  )}
                  <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                    {option.label}
                  </span>
                  <span className="text-xs text-neutral-500">({option.count})</span>
                </label>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Fabric Filter */}
        <div className="border-b border-neutral-200 pb-6">
          <button
            onClick={() => toggleSection("Fabric")}
            className="flex items-center justify-between w-full text-left"
            type="button"
          >
            <h3 className="font-semibold text-neutral-900">Fabric</h3>
            {expandedSections.includes("Fabric") ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" />
            )}
          </button>
          <motion.div
            initial={false}
            animate={{
              height: expandedSections.includes("Fabric") ? "auto" : 0,
              opacity: expandedSections.includes("Fabric") ? 1 : 0,
            }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="mt-4 space-y-3">
              {(availableFilters.fabrics.length > 0 ? availableFilters.fabrics : fabrics).map((option) => (
                <label
                  key={option.label}
                  className="flex items-center space-x-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={selectedFabrics.includes(option.label)}
                    onChange={() => handleFilterChange("Fabric", option.label)}
                    className="sr-only"
                  />
                  <div
                    className={`w-4 h-4 border-2 rounded transition-all duration-300 ${
                      selectedFilters["Fabric"]?.includes(option.label)
                        ? "bg-gold-500 border-gold-500"
                        : "border-neutral-300 group-hover:border-gold-400"
                    }`}
                  >
                    {selectedFilters["Fabric"]?.includes(option.label) && (
                      <svg
                        className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-neutral-700 group-hover:text-neutral-900">
                    {option.label}
                  </span>
                  <span className="text-xs text-neutral-500">({option.count})</span>
                </label>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="mt-6 pt-6 border-t border-neutral-200">
        <h3 className="font-semibold text-neutral-900 mb-4">
          Custom Price Range
        </h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <input
              type="number"
              placeholder="Min"
              className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-sm"
              value={minPrice}
              onChange={handleMinPriceChange}
              min={priceRange.min}
              max={priceRange.max}
            />
            <span className="text-neutral-500">-</span>
            <input
              type="number"
              placeholder="Max"
              className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent text-sm"
              value={maxPrice}
              onChange={handleMaxPriceChange}
              min={priceRange.min}
              max={priceRange.max}
            />
          </div>
          <button
            className="w-full btn-outline text-sm py-2"
            type="button"
            onClick={handleApplyRange}
          >
            Apply Range
          </button>
        </div>
      </div>
    </div>
  );
};