"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Share2, Loader2 } from "lucide-react";
import Link from "next/link";
import {
  getWishlist,
  clearWishlist as clearWishlistApi,
  type WishlistProduct,
} from "@/app/lib/services/client/wishlistApi";
import { addToCart } from "@/app/lib/services/client/cartApi";
import { useWishlistStore } from "@/app/lib/wishlistStore";
import { ProductCard, type Product } from "@/app/ui/products/ProductCard";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ||
  "http://localhost:5000";

/** Map wishlist API product to ProductCard Product shape */
function toProductCardProduct(item: WishlistProduct): Product {
  const price = item.price ?? 0;
  const discount = item.discount ?? 0;
  const discountedPrice = discount > 0 ? price * (1 - discount / 100) : price;
  const images = (item.images || []).map((img) =>
    img.startsWith("http") ? img : `${SERVER_URL}${img}`
  );
  return {
    _id: item._id,
    name: item.name,
    price,
    discountedPrice,
    images: images.length ? images : ["/placeholder-image.jpg"],
    averageRating: 0,
    ratings: [],
    stock: item.stock as Product["stock"],
  };
}

function getFirstSizeColor(product: WishlistProduct): { size: string; color: string } {
  const stock = product.stock;
  if (!Array.isArray(stock) || stock.length === 0) return { size: "M", color: "" };
  const first = stock[0];
  const sizes = first?.sizes && typeof first.sizes === "object" ? first.sizes : null;
  const size = sizes
    ? (Object.keys(sizes).find((s) => (sizes as Record<string, number>)[s] > 0) ||
        Object.keys(sizes)[0] ||
        "M")
    : "M";
  return { size, color: first?.color ?? "" };
}

export default function WishlistManagement() {
  const router = useRouter();
  const storeItemIds = useWishlistStore((s) => s.items);
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  const fetchWishlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await getWishlist();
      setItems(list);
    } catch (err: unknown) {
      const ax = err as { response?: { status: number } };
      if (ax.response?.status === 401) {
        router.replace("/login");
        return;
      }
      setError("Failed to load wishlist.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const clearWishlist = async () => {
    setClearing(true);
    try {
      await clearWishlistApi();
      setItems([]);
    } catch (err: unknown) {
      const ax = err as { response?: { status: number } };
      if (ax.response?.status === 401) router.replace("/login");
      else setError("Failed to clear wishlist.");
    } finally {
      setClearing(false);
    }
  };

  const handleAddAllToCart = async () => {
    for (const product of itemsToShow) {
      try {
        const { size, color } = getFirstSizeColor(product);
        await addToCart({
          productId: product._id,
          quantity: 1,
          size,
          color: color || undefined,
        });
      } catch {
        // Skip failed items
      }
    }
    router.push("/cart");
  };

  const itemsToShow =
    storeItemIds.length > 0
      ? items.filter((p) => storeItemIds.includes(p._id))
      : items;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-10 w-10 animate-spin text-gold-600" />
      </div>
    );
  }

  if (items.length === 0 || itemsToShow.length === 0) {
    return (
      <div className="text-center py-12">
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-800 rounded-lg">{error}</div>
        )}
        <div className="w-24 h-24 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="h-12 w-12 text-neutral-400" />
        </div>
        <h2 className="text-2xl font-playfair font-bold text-neutral-900 mb-4">
          Your wishlist is empty
        </h2>
        <p className="text-neutral-600 mb-8">
          Save items you love to your wishlist and shop them later.
        </p>
        <Link href="/products" className="btn-primary">
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-lg">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">
            My Wishlist
          </h1>
          <p className="text-neutral-600">
            {itemsToShow.length} item{itemsToShow.length !== 1 ? "s" : ""} saved
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            className="btn-outline flex items-center space-x-2"
            type="button"
            onClick={() => alert("Share link copied!")}
          >
            <Share2 className="h-4 w-4" />
            <span>Share Wishlist</span>
          </button>

          <button
            onClick={clearWishlist}
            disabled={clearing}
            className="btn-outline text-red-600 border-red-300 hover:bg-red-50 flex items-center space-x-2"
            type="button"
          >
            {clearing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : null}
            <span>{clearing ? "Clearing..." : "Clear All"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {itemsToShow.map((item, index) => (
          <motion.div
            key={item._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
          >
            <ProductCard
              product={toProductCardProduct(item)}
              viewMode="grid"
            />
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="bg-white rounded-xl shadow-luxury p-6"
      >
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">
          Wishlist Actions
        </h3>
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            className="btn-primary flex items-center justify-center space-x-2"
            type="button"
            onClick={handleAddAllToCart}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add All to Cart</span>
          </button>
          <button
            className="btn-outline flex items-center justify-center space-x-2"
            type="button"
            onClick={() => alert("Share link copied!")}
          >
            <Share2 className="h-4 w-4" />
            <span>Share with Friends</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
