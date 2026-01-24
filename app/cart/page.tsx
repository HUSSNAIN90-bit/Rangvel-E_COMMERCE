"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Heart,
  ArrowLeft,
} from "lucide-react";
import { useCartStore } from "../lib/cartStore";
import { useWishlistStore } from "../lib/wishlistStore";

// Helper to safely format numbers
function safeLocaleString(value: any) {
  if (typeof value === "number" && !isNaN(value)) {
    return value.toLocaleString();
  }
  return "0";
}

// ---

const CartPage: React.FC = () => {
  const {
    items,
    updateQuantity,
    removeItem,
    getTotalPrice,
    getTotalItems,
    clearCart,
    fetchCart,
    _id, // <-- add _id from store if available
  } = useCartStore();
  const { addItem: addToWishlist } = useWishlistStore();
  const router = useRouter();

  // Fetch cart data on mount
  useEffect(() => {
    fetchCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMoveToWishlist = (item: any) => {
    addToWishlist({
      id: item._id,
      name: item.name,
      price: item.price,
      image: item.image,
    });
    removeItem(item._id);
  };

  // Defensive: ensure getTotalPrice always returns a number
  const totalPrice = Number(getTotalPrice()) || 0;
  const totalItems = Number(getTotalItems()) || 0;

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="h-12 w-12 text-neutral-400" />
          </div>
          <h2 className="text-2xl font-playfair font-bold text-neutral-900 mb-4">
            Your cart is empty
          </h2>
          <p className="text-neutral-600 mb-8">
            Looks like you haven't added any items to your cart yet.
          </p>
          <Link href="/products" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Find _id from items if not present in store (fallback)
  let effectiveCartId = _id;
  if (!effectiveCartId && items.length > 0) {
    // Try to get cart id from first item if available
    if (items[0].cartId) {
      effectiveCartId = items[0].cartId;
    }
  }

  // Fallback: if still no _id, use "current" as a placeholder
  if (!effectiveCartId) {
    effectiveCartId = "current";
  }

  const handleCheckout = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(`/checkout/order/${effectiveCartId}`);
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Link
            href="/products"
            className="p-2 hover:bg-white rounded-lg transition-colors duration-300"
          >
            <ArrowLeft className="h-5 w-5 text-neutral-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-playfair font-bold text-neutral-900">
              Shopping Cart
            </h1>
            <p className="text-neutral-600">
              {totalItems} {totalItems === 1 ? "item" : "items"} in your cart
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item: any, index: number) => {
              const itemPrice =
                typeof item.productId.discountedPrice === "number" &&
                item.productId.discountedPrice > 0
                  ? Number(item.productId.discountedPrice)
                  : Number(item.productId.price) || 0;
              const itemQuantity = Number(item.quantity) || 0;
              const itemTotal = itemPrice * itemQuantity;
              return (
                <motion.div
                  key={`${item._id}-${item.size}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-luxury p-6"
                >
                  <div className="flex items-start space-x-4">
                    <Link href={`product/${item.productId._id}`}>
                      <img
                        src={`http://localhost:5000` + item.productId.images[0]}
                        alt={item.productId.name}
                        className="w-24 h-32 object-cover rounded-lg"
                      />
                    </Link>

                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                        {item.productId.name}
                      </h3>

                      <div className="flex items-center space-x-4 text-sm text-neutral-600 mb-4">
                        <span>Size: {item.size}</span>
                        {item.color && <span>Color: {item.color}</span>}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {/* Quantity Controls */}
                          <div className="flex items-center border border-neutral-300 rounded-lg">
                            <button
                              onClick={() => {
                                if (itemQuantity > 0) {
                                  updateQuantity(item._id, itemQuantity - 1);
                                }
                              }}
                              className="p-2 hover:bg-neutral-50 transition-colors duration-300"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span className="px-4 py-2 font-medium">
                              {itemQuantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item._id, itemQuantity + 1)
                              }
                              className="p-2 hover:bg-neutral-50 transition-colors duration-300"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>

                          {/* Action Buttons */}
                          <button
                            onClick={() => handleMoveToWishlist(item)}
                            className="p-2 text-neutral-600 hover:text-red-500 transition-colors duration-300"
                            title="Move to Wishlist"
                          >
                            <Heart className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => removeItem(item._id)}
                            className="p-2 text-neutral-600 hover:text-red-500 transition-colors duration-300"
                            title="Remove Item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <div className="text-lg font-bold text-neutral-900">
                            ₨{safeLocaleString(itemTotal)}
                          </div>
                          <div className="text-sm text-neutral-600">
                            ₨{safeLocaleString(itemPrice)} each
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white rounded-xl shadow-luxury p-6 sticky top-8"
            >
              <h2 className="text-xl font-semibold text-neutral-900 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Subtotal</span>
                  <span className="font-medium">
                    ₨{safeLocaleString(totalPrice)}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-neutral-600">Shipping</span>
                  <span className="font-medium">
                    {totalPrice >= 25000 ? "Free" : "₨200"}
                  </span>
                </div>

                <div className="border-t border-neutral-200 pt-4">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>
                      ₨
                      {safeLocaleString(
                        totalPrice + (totalPrice >= 25000 ? 0 : 200)
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {totalPrice < 25000 && (
                <div className="bg-gold-50 border border-gold-200 rounded-lg p-4 mb-6">
                  <p className="text-sm text-gold-800">
                    Add ₨{safeLocaleString(25000 - totalPrice)} more for free
                    shipping!
                  </p>
                </div>
              )}

              <div className="space-y-3">
                <button
                  type="button"
                  className="w-full btn-primary block text-center"
                  onClick={handleCheckout}
                >
                  Proceed to Checkout
                </button>

                <Link
                  href="/products"
                  className="w-full btn-secondary block text-center"
                >
                  Continue Shopping
                </Link>
              </div>

              {/* Security Badges */}
              <div className="mt-6 pt-6 border-t border-neutral-200">
                <div className="flex items-center justify-center space-x-4 text-xs text-neutral-500">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Secure Checkout</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>SSL Encrypted</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
