"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
  { value: "popular", label: "Most Popular" },
  { value: "name-az", label: "Name: A to Z" },
  { value: "name-za", label: "Name: Z to A" },
];

interface ProductSortProps {
  value: string;
  onChange: (value: string) => void;
}

export const ProductSort: React.FC<ProductSortProps> = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = sortOptions.find((option) => option.value === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex items-center space-x-2 px-4 py-2 bg-white border border-neutral-300 rounded-lg hover:border-gold-400 focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all duration-300"
      >
        <span className="text-sm font-medium text-neutral-700">
          Sort by: {selectedOption?.label}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-neutral-500 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 mt-2 w-56 bg-white border border-neutral-200 rounded-lg shadow-luxury-lg z-20">
            <div className="py-2">
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors duration-300 ${
                    value === option.value
                      ? "bg-gold-50 text-gold-700 font-medium"
                      : "text-neutral-700 hover:bg-neutral-50"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}