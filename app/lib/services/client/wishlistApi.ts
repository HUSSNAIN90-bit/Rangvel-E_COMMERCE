import axios from "axios";

const API_BASE =
  (process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ||
    "http://localhost:5000") + "/api/auth";

const withCreds = { withCredentials: true };

export interface WishlistProduct {
  _id: string;
  name: string;
  price: number;
  images: string[];
  discount?: number;
  stock?: Array<{ color: string; sizes: Record<string, number> }>;
}

export interface WishlistResponse {
  wishlist: WishlistProduct[];
}

export const getWishlist = async (): Promise<WishlistProduct[]> => {
  const res = await axios.get<WishlistResponse>(`${API_BASE}/wishlist`, withCreds);
  return res.data.wishlist || [];
};

export const addToWishlist = async (productId: string): Promise<void> => {
  await axios.post(
    `${API_BASE}/wishlist`,
    { productId },
    { ...withCreds, headers: { "Content-Type": "application/json" } }
  );
};

export const removeFromWishlist = async (productId: string): Promise<void> => {
  await axios.delete(`${API_BASE}/wishlist/${productId}`, withCreds);
};

export const clearWishlist = async (): Promise<void> => {
  await axios.delete(`${API_BASE}/wishlist/clear`, withCreds);
};
