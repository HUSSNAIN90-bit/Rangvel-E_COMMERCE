import axios from "axios";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/order";

const withCreds = { withCredentials: true };

export interface OrderItemProduct {
  _id: string;
  name: string;
  price: number;
  images?: string[];
}

export interface OrderItem {
  product: OrderItemProduct | string;
  Quentity: number;
  color: string;
  size: string;
  discountedPrice?: number;
}

export interface UserOrder {
  _id: string;
  orderId: number;
  status: string;
  totalPrice: number;
  totalItems?: number;
  createdAt: string;
  items: OrderItem[];
  shippingAddress?: {
    name: string;
    address: string;
    city: string;
    postalCode?: string;
    phoneNumber: string;
  };
  trackingNumber?: string;
  deliveredAt?: string;
  isCancelled?: boolean;
}

/** Fetch current user's orders (requires auth cookie). */
export const getMyOrders = async (): Promise<UserOrder[]> => {
  const res = await axios.get<UserOrder[]>(`${API_BASE}/get/user`, withCreds);
  return Array.isArray(res.data) ? res.data : [];
};

/** Fetch a single order by id (user can only fetch own orders). */
export const getOrderById = async (orderId: string): Promise<UserOrder> => {
  const res = await axios.get<UserOrder>(`${API_BASE}/get/${orderId}`, withCreds);
  return res.data;
};

/** Cancel a pending order (user can only cancel own pending orders). */
export const cancelOrder = async (orderId: string): Promise<void> => {
  await axios.delete(`${API_BASE}/delete/${orderId}`, withCreds);
};
