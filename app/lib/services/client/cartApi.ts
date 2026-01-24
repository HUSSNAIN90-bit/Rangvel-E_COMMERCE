// rangvel/app/lib/services/client/cartApi.ts
import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/cart";

export async function getCart() {
  const res = await axios.get(`${API_BASE}/get`, { withCredentials: true });
  return res.data; // Should include items with _id, productId, size, color, quantity, etc.
}

interface AddToCartParams {
  productId: string;
  quantity: number;
  size?: string;
  color?: string;
}

export async function addToCart({ productId, quantity, size, color }: AddToCartParams) {
  if (!productId || typeof productId !== "string" || productId.trim() === "") {
    throw new Error("Invalid productId");
  }
  const res = await axios.post(`${API_BASE}/add`, { productId, quantity, size, color }, { withCredentials: true });
  return res.data;
}

export async function updateCartItem(itemId: string, quantity: number) {
  const res = await axios.put(`${API_BASE}/${itemId}`, { quantity }, { withCredentials: true });
  return res.data;
}

export async function removeCartItem(itemId: string) {
  const res = await axios.delete(`${API_BASE}/${itemId}`, { withCredentials: true });
  return res.data;
}

export async function clearCart() {
  const res = await axios.delete(`${API_BASE}/clear`, { withCredentials: true });
  return res.data;
}
