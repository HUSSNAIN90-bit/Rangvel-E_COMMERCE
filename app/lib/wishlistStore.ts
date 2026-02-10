import { create } from "zustand";
import {
  getWishlist,
  addToWishlist as addToWishlistApi,
  removeFromWishlist as removeFromWishlistApi,
  clearWishlist as clearWishlistApi,
} from "./services/client/wishlistApi";

/** Legacy shape for ProductCard addItem - we only need id for API */
interface WishlistItem {
  id: string;
  name?: string;
  price?: number;
  image?: string;
  originalPrice?: number;
}

interface WishlistState {
  /** Product IDs in the wishlist (synced with backend when authenticated) */
  items: string[];
  addItem: (item: WishlistItem | string) => Promise<void>;
  removeItem: (id: string) => Promise<void>;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => Promise<void>;
  /** Fetch wishlist from API (call after login/session restore) */
  fetchWishlist: () => Promise<void>;
  /** Clear local state (e.g. on logout) */
  setItems: (ids: string[]) => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],

  fetchWishlist: async () => {
    try {
      const list = await getWishlist();
      set({ items: list.map((p) => p._id) });
    } catch {
      set({ items: [] });
    }
  },

  addItem: async (itemOrId) => {
    const id = typeof itemOrId === "string" ? itemOrId : itemOrId.id;
    const { items } = get();
    if (items.includes(id)) return;
    try {
      await addToWishlistApi(id);
      set({ items: [...items, id] });
    } catch {
      set({ items: [...items, id] });
    }
  },

  removeItem: async (id) => {
    const { items } = get();
    try {
      await removeFromWishlistApi(id);
      set({ items: items.filter((x) => x !== id) });
    } catch {
      set({ items: items.filter((x) => x !== id) });
    }
  },

  isInWishlist: (id) => get().items.includes(id),

  clearWishlist: async () => {
    try {
      await clearWishlistApi();
    } finally {
      set({ items: [] });
    }
  },

  setItems: (ids) => set({ items: ids }),
}));
