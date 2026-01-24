"use client";

import React, { useState, useCallback } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useWishlistStore } from "../../lib/wishlistStore";
import { useCartStore } from "../../lib/cartStore";

// ProductType rewritten to match server/models/Product.js
type ProductType = {
  _id: string;
  name: string;
  price: number;
  images: string[];
  discount?: number;
  discountedPrice?: number;
  averageRating?: number;
  ratings?: { user: string; rating: number; comment?: string }[];
  stock?: {
    color: string;
    sizes: {
      S: number;
      M: number;
      L: number;
      XL: number;
    };
  }[];
  fabricDetails?: {
    material?: string;
    origin?: string;
    careInstructions?: string[];
  };
};

type ProductComponentParams = {
  product: ProductType;
  index?: number;
  inView?: boolean;
};

function getTotalStock(product: ProductType): number {
  if (!Array.isArray(product.stock)) return 0;
  return product.stock.reduce((sum, stockItem) => {
    if (!stockItem || !stockItem.sizes) return sum;
    return (
      sum +
      (stockItem.sizes.S || 0) +
      (stockItem.sizes.M || 0) +
      (stockItem.sizes.L || 0) +
      (stockItem.sizes.XL || 0)
    );
  }, 0);
}

const ProductComponent: React.FC<ProductComponentParams> = ({
  product,
  index = 0,
  inView = true,
}) => {
  const {
    addItem: addToWishlist,
    isInWishlist,
    removeItem: removeFromWishlist,
  } = useWishlistStore();
  const { addItem: addToCart } = useCartStore();

  // Quantity state for add to cart, default 1
  const [quantity, setQuantity] = useState<number>(1);

  // Ensure quantity is always between 1 and 100
  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = parseInt(e.target.value, 10);
    if (isNaN(value)) value = 1;
    if (value < 1) value = 1;
    if (value > 100) value = 100;
    setQuantity(value);
  };

  const handleWishlistToggle = (prod: ProductType) => {
    if (isInWishlist(prod._id)) {
      removeFromWishlist(prod._id);
    } else {
      addToWishlist({
        id: prod._id,
        name: prod.name,
        price: prod.price,
        image: prod.images?.[0] || "",
      });
    }
  };

  // REWRITE: Remove extra properties from addToCart call, only pass allowed keys
  const handleAddToCart = (prod: ProductType) => {
    addToCart({
      productId: prod._id,
      quantity: 1,
      size: (() => {
        // Find the first stock item with available size > 0
        if (product.stock && Array.isArray(product.stock)) {
          for (const stockItem of product.stock) {
            if (stockItem.sizes) {
              // Use explicit typing to avoid TS error
              const sizes = stockItem.sizes as {
                S: number;
                M: number;
                L: number;
                XL: number;
              };
              for (const sizeKey of ["S", "M", "L", "XL"] as const) {
                if (sizes[sizeKey] && sizes[sizeKey] > 0) {
                  return sizeKey;
                }
              }
            }
          }
        }
        // Fallback to "M" if nothing found
        return "M";
      })(),
      color: (() => {
        // Find the first color with available stock > 0
        if (product.stock && Array.isArray(product.stock)) {
          for (const stockItem of product.stock) {
            if (stockItem.sizes) {
              const sizes = stockItem.sizes as {
                S: number;
                M: number;
                L: number;
                XL: number;
              };
              for (const sizeKey of ["S", "M", "L", "XL"] as const) {
                if (sizes[sizeKey] && sizes[sizeKey] > 0) {
                  return stockItem.color;
                }
              }
            }
          }
        }
        // Fallback: return first color from stock if available, else undefined
        if (
          product.stock &&
          Array.isArray(product.stock) &&
          product.stock.length > 0
        ) {
          return product.stock[0].color;
        }
        return undefined;
      })(),
    });
  };

  // Calculate out of stock based on all stock items and sizes
  const totalStock = getTotalStock(product);
  const isOutOfStock = totalStock === 0;

  // Image carousel state
  const [imageIndex, setImageIndex] = useState(0);
  const images =
    product.images && product.images.length > 0
      ? product.images
      : ["/placeholder.png"];
  const totalImages = images.length;

  const handlePrev = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setImageIndex((prev: number) => (prev - 1 + totalImages) % totalImages);
    },
    [totalImages]
  );
  const handleNext = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setImageIndex((prev: number) => (prev + 1) % totalImages);
    },
    [totalImages]
  );

  return (
    <motion.div
      key={product._id}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group card-luxury overflow-hidden"
    >
      <div className="relative overflow-hidden">
        {/* Out of Stock Label */}

        {/* Image index state and handlers */}
        <>
          <Image
            src={
              images[imageIndex].startsWith("/")
                ? images[imageIndex] === "/placeholder.png"
                  ? "/placeholder.png"
                  : `http://localhost:5000${images[imageIndex]}`
                : images[imageIndex]
            }
            alt={product.name}
            width={400}
            height={320}
            className="w-full h-80 object-top object-cover transition-transform duration-700 group-hover:scale-110"
            priority={index === 0}
          />

          {/* Image navigation buttons */}
          {totalImages > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute top-1/2 left-2 -translate-y-1/2 cursor-pointer bg-white/80 hover:bg-white text-neutral-700 rounded-full p-2 shadow transition opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
                aria-label="Previous image"
                tabIndex={0}
              >
                <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                  <path
                    d="M13 15l-5-5 5-5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute top-1/2 right-2 cursor-pointer -translate-y-1/2 bg-white/80 hover:bg-white text-neutral-700 rounded-full p-2 shadow transition opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto"
                aria-label="Next image"
                tabIndex={0}
              >
                <svg width="20" height="20" fill="none" viewBox="0 0 20 20">
                  <path
                    d="M7 5l5 5-5 5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          )}
        </>

        {/* Badge */}
        {!isOutOfStock && (
          <div className="absolute top-4 left-4">
            <span className="bg-gold-600 text-white text-xs font-light px-3 py-1 rounded-full">
              - {product.discount}%
            </span>
          </div>
        )}
        {/* badge not present in schema */}

        {/* Wishlist Button */}

        {isOutOfStock ? (
          <div className="absolute z-20 top-4 right-4  bg-gold-600 text-white text-xs font-semibold px-4 py-1 rounded-full shadow-lg pointer-events-none select-none">
            Out of Stock
          </div>
        ) : (
          <button
            type="button"
            onClick={() => handleWishlistToggle(product)}
            className={`absolute top-4 right-4 p-2 rounded-full transition-all duration-300 cursor-pointer ${
              isInWishlist(product._id)
                ? "bg-red-500 text-white"
                : "bg-white/80 text-neutral-600 hover:bg-white hover:text-red-500"
            }`}
            aria-label={
              isInWishlist(product._id)
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
          >
            <Heart
              className={`h-4 w-4 ${
                isInWishlist(product._id) ? "fill-current" : ""
              }`}
            />
          </button>
        )}

        {/* Quick Actions */}
        <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
          <div className="flex space-x-2 items-center">
            <Link
              href={`/product/${product._id}`}
              className="flex-1 bg-white/90 backdrop-blur-sm text-neutral-900 text-center py-2 px-4 rounded-lg font-medium hover:bg-white transition-colors duration-300"
              tabIndex={0}
            >
              Quick View
            </Link>
            {/* Quantity input, only if not out of stock */}

            <button
              type="button"
              onClick={() => {
                if (!isOutOfStock) handleAddToCart(product);
              }}
              className={`${
                isOutOfStock
                  ? "bg-neutral-300 text-neutral-400 cursor-not-allowed"
                  : "bg-gold-600 hover:bg-gold-700 cursor-pointer text-white"
              } p-2 rounded-lg transition-colors duration-300`}
              aria-label="Add to cart"
              disabled={isOutOfStock}
              tabIndex={isOutOfStock ? -1 : 0}
            >
              <ShoppingBag className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 py-4 flex flex-col justify-end">
        {/* Rating and reviews not present in schema */}
        <div className="flex items-center space-x-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${
                product.averageRating && i < Math.round(product.averageRating)
                  ? "text-gold-500 fill-current"
                  : "text-neutral-300"
              }`}
            />
          ))}
          <span className="text-sm text-neutral-600 ml-2">
            ({product.ratings?.length ?? 0})
          </span>
        </div>

        <h3 className="font-semibold text-neutral-900 mb-2  transition-colors duration-300">
          {product.name}
        </h3>

        <div className="flex items-center space-x-2">
          <span className="text-lg font-bold text-neutral-900">
            ₨{(product.discountedPrice ?? product.price).toLocaleString()}
          </span>
          {/* originalPrice not present, but show line-through if discount */}
          {product.discount && product.discount > 0 && (
            <span className="text-sm text-neutral-500 line-through">
              ₨{product.price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Show savings if discount */}
        {product.discount &&
          product.discount > 0 &&
          product.discountedPrice !== undefined && (
            <div className="mt-2">
              <span className="text-sm text-green-600 font-medium">
                Save ₨
                {(product.price - product.discountedPrice).toLocaleString()}
              </span>
            </div>
          )}
      </div>
    </motion.div>
  );
};

export default ProductComponent;
