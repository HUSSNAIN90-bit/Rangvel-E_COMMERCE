import { create } from 'zustand';

interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string;
  originalPrice?: number;
}

interface WishlistState {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  addItem: (item) => {
    const items = get().items;
    if (!items.find(i => i.id === item.id)) {
      set({ items: [...items, item] });
    }
  },
  removeItem: (id) => {
    set({ items: get().items.filter(i => i.id !== id) });
  },
  isInWishlist: (id) => {
    return get().items.some(i => i.id === id);
  },
  clearWishlist: () => set({ items: [] }),
}));