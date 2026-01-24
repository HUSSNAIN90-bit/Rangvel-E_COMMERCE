"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Star,
  Heart,
  ShoppingBag,
  Truck,
  Shield,
  RotateCcw,
  Ruler,
} from "lucide-react";
import { useWishlistStore } from "../../lib/wishlistStore";
import { useCartStore } from "../../lib/cartStore";

interface Product {
  _id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discountedPrice?: number;
  discount?: number;
  rating: number;
  reviews: number;
  badge?: string;
  category: string;
  description: string;
  features: string[];
  sizes: string[];
  colors: { name: string; value: string }[];
  inStock: boolean;
  stockCount: number;
  sku: string;
  fabricDetails:{
    material: string,
    origin: string
  }
  care: string;
  origin: string;
  images?: string[];
}

interface CartCombo {
  color: string;
  size: string;
  quantity?: number;
  itemId?: string;
  productId?: string;
}

interface ProductInfoProps {
  product: Product;
  stockMap: Record<string, Record<string, number>>;
  cartCombos?: CartCombo[];
}

export default function ProductInfo({
  product,
  stockMap,
  cartCombos: cartCombosProp,
}: ProductInfoProps) {
  const router = useRouter();
  
  // Defensive checks for colors and sizes
  const hasColors = Array.isArray(product.colors) && product.colors.length > 0;
  const hasSizes = Array.isArray(product.sizes) && product.sizes.length > 0;

  const allColors = hasColors ? product.colors : [];
  const allSizes = hasSizes ? product.sizes : [];

  // Derive cart combos from the reactive cart store so UI updates immediately
  const cartItems = useCartStore((s) => s.items);
  // Include productId from the cart item so we can scope combos to this product
  const cartCombos: CartCombo[] = cartItems.map((it: any) => ({
    color: it.color || "Default",
    size: it.size,
    quantity: it.quantity,
    itemId: it._id,
    // backend sometimes returns productId as an object with _id or as a string
    productId:
      it.productId && typeof it.productId === "object"
        ? it.productId._id || it.productId.id || undefined
        : it.productId,
  }));

  // Get available colors (at least one size in stock)
  const availableColors = useMemo(() => {
    if (!hasColors) return [];
    return product.colors.filter((color) => {
      const sizes = stockMap[color.name] || {};
      return Object.values(sizes).some((count) => count > 0);
    });
  }, [product.colors, stockMap, hasColors]);

  // Get available sizes for a color
  const getAvailableSizes = (colorName: string) =>
    stockMap[colorName] ? Object.keys(stockMap[colorName]) : [];

  // Is a size out of stock for a color
  const isSizeOutOfStock = (colorName: string, size: string) =>
    (stockMap[colorName]?.[size] ?? 0) === 0;

  // Is a color out of stock (all sizes 0)
  const isColorOutOfStock = (colorName: string) => {
    const sizes = stockMap[colorName] || {};
    return Object.values(sizes).every((count) => count === 0);
  };

  // Get stock for color+size
  const getStock = (colorName: string, size: string) =>
    stockMap[colorName]?.[size] ?? 0;

  // Product out of stock if not inStock or stockCount is 0
  const productOutOfStock = !product.inStock || product.stockCount === 0;

  // Initial color selection
  const initialColor =
    !productOutOfStock && availableColors.length > 0
      ? availableColors[0]
      : hasColors
      ? product.colors[0]
      : undefined;

  const [selectedColor, setSelectedColor] = useState<
    { name: string; value: string } | undefined
  >(initialColor);

  // Initial size selection
  const initialSize =
    !productOutOfStock && initialColor
      ? getAvailableSizes(initialColor.name).find(
          (size) => !isSizeOutOfStock(initialColor.name, size)
        ) || ""
      : hasSizes
      ? product.sizes[0]
      : "";

  const [selectedSize, setSelectedSize] = useState<string>(initialSize);
  const [quantity, setQuantity] = useState<number>(1);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  // Selected stock for current color/size
  const selectedStock =
    selectedColor && selectedSize
      ? getStock(selectedColor.name, selectedSize)
      : 0;

  // --- Cart logic for disabling Add to Cart if color+size is already in cart ---
  // colorInCart: any cartCombo with same color (regardless of size)
  const colorInCart = useMemo(() => {
    if (!selectedColor) return false;
    return cartCombos?.some(
      (combo) => combo.color === selectedColor.name && combo.productId === product._id
    );
  }, [cartCombos, selectedColor]);

  // colorSizeInCart: any cartCombo with same color and size
  const colorSizeInCart = useMemo(() => {
    if (!selectedColor || !selectedSize) return false;
    return cartCombos?.some(
      (combo) =>
        combo.productId === product._id &&
        combo.color === selectedColor.name &&
        combo.size === selectedSize
    );
  }, [cartCombos, selectedColor, selectedSize]);

  // Find the cart combo for the selected color and size, including quantity and itemId
  const selectedCartCombo = useMemo(() => {
    if (!selectedColor || !selectedSize) return null;
    return cartCombos?.find(
      (combo) =>
        combo.productId === product._id &&
        combo.color === selectedColor.name &&
        combo.size === selectedSize
    );
  }, [cartCombos, selectedColor, selectedSize]);

  // Update selectedColor if product/colors change
  useEffect(() => {
    if (productOutOfStock) {
      setSelectedColor(hasColors ? product.colors[0] : undefined);
    } else if (
      selectedColor &&
      !availableColors.some((c) => c.name === selectedColor.name)
    ) {
      setSelectedColor(availableColors[0]);
    } else if (!selectedColor && availableColors.length > 0) {
      setSelectedColor(availableColors[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.colors, productOutOfStock, availableColors, hasColors]);

  // Update selectedSize if selectedColor or product/sizes change
  useEffect(() => {
    if (!selectedColor) {
      setSelectedSize("");
      return;
    }
    if (productOutOfStock) {
      setSelectedSize(hasSizes ? product.sizes[0] : "");
    } else {
      const availableSizes = getAvailableSizes(selectedColor.name);
      if (selectedSize && isSizeOutOfStock(selectedColor.name, selectedSize)) {
        const firstAvailable = availableSizes.find(
          (size) => !isSizeOutOfStock(selectedColor.name, size)
        );
        setSelectedSize(firstAvailable || "");
      } else if (!selectedSize && availableSizes.length > 0) {
        // If no size is selected but there are available sizes, select the first one
        const firstAvailable = availableSizes.find(
          (size) => !isSizeOutOfStock(selectedColor.name, size)
        );
        setSelectedSize(firstAvailable || "");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedColor, product.sizes, productOutOfStock, hasSizes]);

  // Reset quantity if selectedStock changes
  useEffect(() => {
    if (quantity > selectedStock) {
      setQuantity(selectedStock > 0 ? selectedStock : 1);
    }
    // If cart combo changes, update updateQuantity state as well
    if (selectedCartCombo) {
      setUpdateQuantity(selectedCartCombo.quantity || 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStock, selectedCartCombo]);

  const {
    addItem: addToWishlist,
    isInWishlist,
    removeItem: removeFromWishlist,
  } = useWishlistStore();

  const { addItem: addToCart, updateQuantity: updateCartQuantity, removeItem: removeCartItem } = useCartStore();

  const handleWishlistToggle = () => {
    if (isInWishlist(product._id)) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist({
        id: product._id,
        name: product.name,
        price: product.price,
        image:
          (product.images && product.images[0]) ||
          "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop",
        originalPrice: product.originalPrice,
      });
    }
  };

  // Fix: Ensure productId is a string and not undefined/null for cartStore
  // On add to cart, also update local cartCombos with the new color and size
  const handleAddToCart = () => {
    if (
      !productOutOfStock &&
      selectedColor &&
      selectedSize &&
      selectedStock > 0 &&
      !colorSizeInCart
    ) {
      addToCart({
        productId: product._id,
        quantity: quantity,
        size: selectedSize,
        color: selectedColor.name,
      });
    }
  };

  const handleBuyNow = () => {
    // First add to cart if not already in cart
    if (
      !productOutOfStock &&
      selectedColor &&
      selectedSize &&
      selectedStock > 0
    ) {
      if (!colorSizeInCart) {
        // Add to cart first
        addToCart({
          productId: product._id,
          quantity: quantity,
          size: selectedSize,
          color: selectedColor.name,
        });
      }
      
      // Navigate to checkout after a short delay to ensure cart is updated
      setTimeout(() => {
        router.push('/checkout/order/current');
      }, 100);
    }
  };

  // For updating cart quantity in modal
  const [showUpdateQuantity, setShowUpdateQuantity] = useState(false);
  const [updateQuantity, setUpdateQuantity] = useState(
    selectedCartCombo?.quantity || 1
  );

  // --- FIX: Show updated quantity immediately after update ---
  // We'll use a local state to optimistically update the quantity for instant feedback.
  const [optimisticCartQuantity, setOptimisticCartQuantity] = useState<number | null>(null);

  // When selectedCartCombo changes, reset the optimistic quantity
  useEffect(() => {
    setOptimisticCartQuantity(null);
    setUpdateQuantity(selectedCartCombo?.quantity || 1);
  }, [selectedCartCombo?.quantity, selectedCartCombo?.itemId]);

  // Handle update via input or buttons
  const handleUpdateCartQuantity = (
    itemId: string | undefined,
    quantity: number
  ) => {
    if (!itemId) return;
    // Clamp quantity to [1, selectedStock]
    const clamped = Math.max(1, Math.min(selectedStock, quantity));
    setOptimisticCartQuantity(clamped); // Optimistically update for instant UI feedback
    updateCartQuantity(itemId, clamped);
    setShowUpdateQuantity(false);
  };

  // For showing available quantity in cart on input
  const availableInCart = selectedCartCombo?.quantity || 0;

  const benefits = [
    { icon: Truck, text: "Free shipping on orders over ₨25,000" },
    { icon: Shield, text: "100% authentic guarantee" },
    { icon: RotateCcw, text: "30-day return policy" },
  ];

  // Helper to get the displayed cart quantity (optimistic if set, else from cart, else 1)
  const getDisplayedCartQuantity = () => {
    if (optimisticCartQuantity !== null) return optimisticCartQuantity;
    if (selectedCartCombo && typeof selectedCartCombo.quantity === "number") return selectedCartCombo.quantity;
    return 1;
  };

  const [removing, setRemoving] = useState(false);

  // Track if the user just removed the item from cart, to force showing Add to Cart button immediately
  const [justRemoved, setJustRemoved] = useState(false);

  const handleRemoveFromCart = async (itemId: string | undefined) => {
    if (!itemId) return;
    if (!window.confirm("Are you sure you want to remove this item from your cart?")) return;
    setRemoving(true);
    try {
      await removeCartItem(itemId);
      setJustRemoved(true); // Set flag to force Add to Cart button

  // UI will update automatically from the cart store
    } finally {
      setRemoving(false);
    }
  };

  // When selectedCartCombo changes and is null (item removed), reset justRemoved after a short delay
  useEffect(() => {
    if (justRemoved && !selectedCartCombo) {
      // Optionally, you can reset justRemoved after a short delay for smoother UX
      const timeout = setTimeout(() => setJustRemoved(false), 500);
      return () => clearTimeout(timeout);
    }
    if (selectedCartCombo) {
      setJustRemoved(false);
    }
  }, [selectedCartCombo, justRemoved]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        {product.discount && product.discount > 0 && (
          <span className="inline-block bg-gold-600 text-white text-sm font-semibold px-3 py-1 rounded-full mb-4">
            SALE
          </span>
        )}

        <h1 className="text-3xl md:text-4xl font-playfair font-bold text-neutral-900 mb-4">
          {product.name}
        </h1>

        {productOutOfStock && (
          <div className="mb-4">
            <span className="inline-block bg-red-100 text-red-700 text-base font-semibold px-4 py-2 rounded">
              Out of Stock
            </span>
          </div>
        )}

        <div className="flex items-center space-x-4 mb-4">
          <div className="flex items-center space-x-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-5 w-5 ${
                  i < Math.floor(product.rating)
                    ? "text-gold-500 fill-current"
                    : "text-neutral-300"
                }`}
              />
            ))}
            <span className="text-sm text-neutral-600 ml-2">
              {product.rating} ({product.reviews ? product.reviews : 0} reviews)
            </span>
          </div>
          <span className="text-sm text-neutral-500">SKU: {product._id}</span>
        </div>

        <div className="flex items-center space-x-4 mb-6">
          <span className="text-3xl font-bold text-neutral-900">
            ₨
            {(product.discount && product.discount > 0
              ? product.discountedPrice
              : product.price) !== undefined
              ? (product.discount && product.discount > 0
                  ? product.discountedPrice
                  : product.price)!.toLocaleString()
              : ""}
          </span>
          {product.discount && (
            <>
              <span className="text-xl text-neutral-500 line-through">
                ₨{product.price}
              </span>
              <span className="bg-green-100 text-green-800 text-sm font-semibold px-2 py-1 rounded">
                Save {product.discount}%
              </span>
            </>
          )}
        </div>

        <p className="text-neutral-600 leading-relaxed mb-6">
          {product.description}
        </p>
      </div>

      {/* Color Selection */}
      <div>
        <h3 className="font-semibold text-neutral-900 mb-3">
          Color:{" "}
          <span className="font-normal">
            {selectedColor ? selectedColor.name : ""}
          </span>
        </h3>
        <div className="flex space-x-3">
          {(productOutOfStock ? allColors : availableColors).map((color) => {
            const isOut =
              productOutOfStock ||
              !Object.values(stockMap[color.name] || {}).some(
                (count) => count > 0
              );
            return (
              <button
                key={color.name}
                onClick={() => !isOut && setSelectedColor(color)}
                className={`w-10 h-10 rounded-full border-2 cursor-pointer transition-all duration-300 ${
                  selectedColor && selectedColor.name === color.name
                    ? "border-gold-500 ring-2 ring-gold-200"
                    : "border-neutral-300 hover:border-neutral-400"
                } ${isOut ? "opacity-50 cursor-not-allowed" : ""}`}
                style={{
                  backgroundColor: color.name,
                  textDecoration: isOut ? "line-through" : undefined,
                }}
                title={color.name}
                type="button"
                disabled={isOut}
              />
            );
          })}
        </div>
      </div>

      {/* Size Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-neutral-900">Size</h3>
          <button
            onClick={() => setShowSizeGuide(true)}
            className="text-sm text-gold-600 hover:text-gold-700 font-medium flex items-center space-x-1"
            type="button"
          >
            <Ruler className="h-4 w-4" />
            <span>Size Guide</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {(productOutOfStock
            ? allSizes
            : selectedColor
            ? getAvailableSizes(selectedColor.name)
            : []
          ).map((size) => {
            const outOfStock =
              productOutOfStock ||
              (selectedColor
                ? isSizeOutOfStock(selectedColor.name, size)
                : true);
            return (
              <button
                key={size}
                onClick={() => !outOfStock && setSelectedSize(size)}
                className={`py-3 px-4 border rounded-lg font-medium cursor-pointer transition-all duration-300 ${
                  selectedSize === size
                    ? "border-gold-500 bg-gold-50 text-gold-700"
                    : "border-neutral-300 hover:border-neutral-400 text-neutral-700"
                } ${
                  outOfStock
                    ? "opacity-50 cursor-not-allowed line-through text-red-500"
                    : ""
                }`}
                type="button"
                disabled={outOfStock}
                style={outOfStock ? { textDecoration: "line-through" } : {}}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity */}
      <div>
        <h3 className="font-semibold text-neutral-900 mb-3">Quantity</h3>
        <div className="flex items-center space-x-4">
          <div className="flex items-center border border-neutral-300 rounded-lg">
            <button
              onClick={() => {
                if (selectedCartCombo) {
                  setUpdateQuantity((prev) => {
                    const newVal = Math.max(1, prev - 1);
                    if (selectedCartCombo.itemId && newVal !== prev) {
                      handleUpdateCartQuantity(selectedCartCombo.itemId, newVal);
                    }
                    return newVal;
                  });
                  setOptimisticCartQuantity((prev) => {
                    if (prev !== null) {
                      return Math.max(1, prev - 1);
                    }
                    return null;
                  });
                } else {
                  setQuantity(Math.max(1, quantity - 1));
                }
              }}
              className="p-3 hover:bg-neutral-50 cursor-pointer transition-colors duration-300"
              type="button"
              disabled={
                selectedStock === 0 ||
                productOutOfStock ||
                (selectedCartCombo
                  ? getDisplayedCartQuantity() <= 1
                  : quantity <= 1)
              }
            >
              -
            </button>
            <span className="px-4 py-3 font-medium">
              {selectedCartCombo ? getDisplayedCartQuantity() : quantity}
            </span>
            <button
              onClick={() => {
                if (selectedCartCombo) {
                  setUpdateQuantity((prev) => {
                    const newVal = Math.min(selectedStock, prev + 1);
                    if (selectedCartCombo.itemId && newVal !== prev) {
                      handleUpdateCartQuantity(selectedCartCombo.itemId, newVal);
                    }
                    return newVal;
                  });
                  setOptimisticCartQuantity((prev) => {
                    if (prev !== null) {
                      return Math.min(selectedStock, prev + 1);
                    }
                    return null;
                  });
                } else {
                  setQuantity(Math.min(selectedStock, quantity + 1));
                }
              }}
              className="p-3 hover:bg-neutral-50 cursor-pointer transition-colors duration-300"
              type="button"
              disabled={
                selectedStock === 0 ||
                productOutOfStock ||
                (selectedCartCombo
                  ? getDisplayedCartQuantity() >= selectedStock
                  : quantity >= selectedStock)
              }
            >
              +
            </button>
          </div>
          <span className="text-sm text-neutral-600">
            {selectedColor && selectedSize
              ? `${selectedColor.name ?? ""} / ${selectedSize} - ${selectedStock} items available`
              : `Select color and size`}
          </span>
        </div>
        {selectedCartCombo && (
          <div className="mt-2 flex items-center space-x-2 text-sm text-blue-600">
            <span>
              You have {getDisplayedCartQuantity()} of this product (Color:{" "}
              {selectedColor?.name ?? "N/A"}, Size: {selectedSize ?? "N/A"}) in your cart.
            </span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="space-y-4">
        <div className="flex space-x-4">
          {(selectedCartCombo && !justRemoved) ? (
            <button
              onClick={() => handleRemoveFromCart(selectedCartCombo.itemId)}
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white"
              type="button"
              disabled={removing}
            >
              <span>{removing ? "Removing..." : "Remove from Cart"}</span>
            </button>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={
                productOutOfStock ||
                (selectedColor ? isColorOutOfStock(selectedColor.name) : true) ||
                !selectedSize ||
                selectedStock === 0
              }
              className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              type="button"
            >
              <ShoppingBag className="h-5 w-5" />
              <span>
                {productOutOfStock
                  ? "Out of Stock"
                  : !selectedSize
                  ? "Select Size"
                  : selectedStock === 0
                  ? "Out of Stock"
                  : "Add to Cart"}
              </span>
            </button>
          )}

          <button
            onClick={handleWishlistToggle}
            className={`p-3 rounded-lg border transition-all duration-300 ${
              isInWishlist(product._id)
                ? "bg-red-50 border-red-300 text-red-600"
                : "bg-white border-neutral-300 text-neutral-600 hover:border-red-300 hover:text-red-600"
            }`}
            type="button"
            disabled={productOutOfStock}
          >
            <Heart
              className={`h-5 w-5 ${
                isInWishlist(product._id) ? "fill-current" : ""
              }`}
            />
          </button>
        </div>

        <button
          onClick={handleBuyNow}
          className="w-full btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
          type="button"
          disabled={
            productOutOfStock ||
            (selectedColor ? isColorOutOfStock(selectedColor.name) : true) ||
            !selectedSize ||
            selectedStock === 0
          }
        >
          {productOutOfStock
            ? "Out of Stock"
            : selectedColor && isColorOutOfStock(selectedColor.name)
            ? "Out of Stock"
            : "Buy Now"}
        </button>
      </div>

      {/* Benefits */}
      <div className="space-y-3 pt-6 border-t border-neutral-200">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <div key={index} className="flex items-center space-x-3">
              <Icon className="h-5 w-5 text-gold-600" />
              <span className="text-sm text-neutral-600">{benefit.text}</span>
            </div>
          );
        })}
      </div>

      {/* Product Details */}
      <div className="pt-6 border-t border-neutral-200">
        <h3 className="font-semibold text-neutral-900 mb-4">Product Details</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-neutral-600">Fabric:</span>
            <span className="text-neutral-900">{product.fabricDetails.material}</span>
          </div>
          {/* <div className="flex justify-between">
            <span className="text-neutral-600">Care:</span>
            <span className="text-neutral-900">{product.fabricDetails.care}</span>
          </div> */}
          <div className="flex justify-between">
            <span className="text-neutral-600">Origin:</span>
            <span className="text-neutral-900">{product.fabricDetails.origin}</span>
          </div>
        </div>
      </div>

      {/* Size Guide Modal */}
      {showSizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowSizeGuide(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-playfair font-bold text-neutral-900">
                Size Guide
              </h2>
              <button
                onClick={() => setShowSizeGuide(false)}
                className="p-2 hover:bg-neutral-100 rounded-full transition-colors duration-300"
                type="button"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200">
                    <th className="text-left py-3 px-4 font-semibold">Size</th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Bust (inches)
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Waist (inches)
                    </th>
                    <th className="text-left py-3 px-4 font-semibold">
                      Hip (inches)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-neutral-100">
                    <td className="py-3 px-4 font-medium">XS</td>
                    <td className="py-3 px-4">32-34</td>
                    <td className="py-3 px-4">24-26</td>
                    <td className="py-3 px-4">34-36</td>
                  </tr>
                  <tr className="border-b border-neutral-100">
                    <td className="py-3 px-4 font-medium">S</td>
                    <td className="py-3 px-4">34-36</td>
                    <td className="py-3 px-4">26-28</td>
                    <td className="py-3 px-4">36-38</td>
                  </tr>
                  <tr className="border-b border-neutral-100">
                    <td className="py-3 px-4 font-medium">M</td>
                    <td className="py-3 px-4">36-38</td>
                    <td className="py-3 px-4">28-30</td>
                    <td className="py-3 px-4">38-40</td>
                  </tr>
                  <tr className="border-b border-neutral-100">
                    <td className="py-3 px-4 font-medium">L</td>
                    <td className="py-3 px-4">38-40</td>
                    <td className="py-3 px-4">30-32</td>
                    <td className="py-3 px-4">40-42</td>
                  </tr>
                  <tr className="border-b border-neutral-100">
                    <td className="py-3 px-4 font-medium">XL</td>
                    <td className="py-3 px-4">40-42</td>
                    <td className="py-3 px-4">32-34</td>
                    <td className="py-3 px-4">42-44</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">XXL</td>
                    <td className="py-3 px-4">42-44</td>
                    <td className="py-3 px-4">34-36</td>
                    <td className="py-3 px-4">44-46</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}