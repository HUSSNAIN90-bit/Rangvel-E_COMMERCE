import { StateCreator, createStore } from "zustand/vanilla";
import * as cartApi from "./services/client/cartApi";

// Fix: Specify type for images array, and make color optional (matches backend)
export interface CartItem {
  _id: string; // Cart item id from backend
  productId: {
    price: number;
    name: string;
    images: string[];
  };
  size: string;
  color?: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  _id?: string; // Cart ID from backend
  isOpen: boolean;
  addItem: (item: { productId: string; quantity: number; size: string; color?: string }) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  setOpen: (open: boolean) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  fetchCart: () => Promise<void>;
}

const cartStoreCreator: StateCreator<CartState> = (set, get) => ({
  items: [],
  _id: undefined,
  isOpen: false,
  async fetchCart() {
    try {
      const cart = await cartApi.getCart();
      set({ items: cart.items || [], _id: cart._id });
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      set({ items: [], _id: undefined });
    }
  },
  async addItem({ productId, quantity, size, color }) {
    await cartApi.addToCart({
      productId,
      quantity,
      size,
      color,
    });
    await get().fetchCart();
  },
  async updateQuantity(itemId: string, quantity: number) {
    await cartApi.updateCartItem(itemId, quantity);
    await get().fetchCart();
  },
  async removeItem(itemId: string) {
    await cartApi.removeCartItem(itemId);
    await get().fetchCart();
  },
  async clearCart() {
    await cartApi.clearCart();
    set({ items: [] });
  },
  setOpen: (open: boolean) => set({ isOpen: open }),
  getTotalItems: () => get().items.reduce((total: number, item: CartItem) => total + item.quantity, 0),
  getTotalPrice: () =>
    get().items.reduce((total: number, item: CartItem) => {
      // If discountedPrice exists and is a number, use it; otherwise use price
      const price =
        typeof (item.productId as any).discountedPrice === "number"
          ? (item.productId as any).discountedPrice
          : item.productId.price;
      return total + price * item.quantity;
    }, 0),
});

import { create } from "zustand";

export const useCartStore = create<CartState>(cartStoreCreator);