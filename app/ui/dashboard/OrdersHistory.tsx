"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Package,
  Eye,
  Download,
  RotateCcw,
  MessageCircle,
  Loader2,
} from "lucide-react";
import {
  getMyOrders,
  cancelOrder as cancelOrderApi,
  type UserOrder,
  type OrderItem,
  type OrderItemProduct,
} from "@/app/lib/services/client/orderApi";

const SERVER_MEDIA =
  process.env.NEXT_PUBLIC_API_URL?.replace("/api", "") ||
  "http://localhost:5000";

function getProductDisplay(item: OrderItem) {
  const product = item.product;
  const name =
    typeof product === "object" && product !== null && "name" in product
      ? (product as OrderItemProduct).name
      : "Product";
  const price =
    typeof product === "object" && product !== null && "price" in product
      ? (product as OrderItemProduct).price
      : 0;
  const images =
    typeof product === "object" && product !== null && "images" in product
      ? (product as OrderItemProduct).images
      : [];
  const image =
    Array.isArray(images) && images.length > 0
      ? images[0].startsWith("http")
        ? images[0]
        : `${SERVER_MEDIA}${images[0]}`
      : undefined;
  return { name, price, image };
}

export const OrdersHistory = () => {
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const router = useRouter();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyOrders();
      setOrders(data);
    } catch (err: unknown) {
      const ax = err as { response?: { status: number; data?: unknown } };
      if (ax.response?.status === 401) {
        router.replace("/login");
        return;
      }
      setError("Failed to load orders. Please try again.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelOrderApi(orderId);
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId
            ? { ...o, status: "cancelled", isCancelled: true }
            : o
        )
      );
    } catch (err: unknown) {
      const ax = err as { response?: { status: number; data?: { error?: string } } };
      if (ax.response?.status === 401) {
        router.replace("/login");
        return;
      }
      alert(ax.response?.data?.error || "Failed to cancel order.");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    const s = (status || "").toLowerCase();
    switch (s) {
      case "delivered":
        return "bg-green-100 text-green-800";
      case "processing":
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-neutral-100 text-neutral-800";
    }
  };

  const formatStatus = (status: string) =>
    status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown";

  const filteredOrders =
    filterStatus === "all"
      ? orders
      : orders.filter(
          (o) => (o.status || "").toLowerCase() === filterStatus
        );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">
            Order History
          </h1>
          <p className="text-neutral-600">Track and manage your orders</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-gold-500 focus:border-transparent"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-gold-600" />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order, index) => {
            const isCancelled =
              (order.status || "").toLowerCase() === "cancelled" ||
              order.isCancelled;
            const isPending =
              (order.status || "").toLowerCase() === "pending";
            const isDelivered =
              (order.status || "").toLowerCase() === "delivered";

            return (
              <motion.div
                key={order._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-xl shadow-luxury overflow-hidden"
              >
                <div className="p-6 border-b border-neutral-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-neutral-900">
                        Order #{order.orderId ?? order._id}
                      </h3>
                      <p className="text-sm text-neutral-600">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          order.status || ""
                        )}`}
                      >
                        {formatStatus(order.status || "")}
                      </span>
                      <span className="text-lg font-bold text-neutral-900">
                        ₨{(order.totalPrice ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <div className="space-y-4">
                    {(order.items || []).map((item, itemIndex) => {
                      const { name, price, image } = getProductDisplay(item);
                      const qty = item.Quentity ?? 1;
                      return (
                        <div
                          key={itemIndex}
                          className="flex items-center space-x-4"
                        >
                          {image ? (
                            <img
                              src={image}
                              alt={name}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-16 h-16 bg-neutral-200 rounded-lg flex items-center justify-center">
                              <Package className="h-6 w-6 text-neutral-400" />
                            </div>
                          )}
                          <div className="flex-1">
                            <h4 className="font-medium text-neutral-900">
                              {name}
                            </h4>
                            <p className="text-sm text-neutral-600">
                              Qty: {qty} • ₨{(price * qty).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {order.trackingNumber && (
                    <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-medium text-neutral-900">
                            Tracking: {order.trackingNumber}
                          </div>
                          {order.deliveredAt ? (
                            <div className="text-sm text-neutral-600">
                              Delivered on{" "}
                              {new Date(
                                order.deliveredAt
                              ).toLocaleDateString()}
                            </div>
                          ) : (
                            <div className="text-sm text-neutral-600">
                              In transit
                            </div>
                          )}
                        </div>
                        <Package className="h-5 w-5 text-neutral-400" />
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      className="btn-outline flex items-center space-x-2"
                      type="button"
                      onClick={() =>
                        router.push(`/dashboard/orders/${order._id}`)
                      }
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Details</span>
                    </button>
                    <button
                      className="btn-outline flex items-center space-x-2"
                      type="button"
                      onClick={() => alert("Download invoice (coming soon)")}
                    >
                      <Download className="h-4 w-4" />
                      <span>Download Invoice</span>
                    </button>
                    {isDelivered && (
                      <>
                        <button
                          className="btn-outline flex items-center space-x-2"
                          type="button"
                          onClick={() =>
                            alert("Return/exchange (coming soon)")
                          }
                        >
                          <RotateCcw className="h-4 w-4" />
                          <span>Return/Exchange</span>
                        </button>
                        <button
                          className="btn-outline flex items-center space-x-2"
                          type="button"
                          onClick={() => alert("Write review (coming soon)")}
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Write Review</span>
                        </button>
                      </>
                    )}
                    {isPending && !isCancelled && (
                      <button
                        className="btn-outline text-red-600 border-red-300 hover:bg-red-50 flex items-center space-x-2"
                        type="button"
                        disabled={cancellingId === order._id}
                        onClick={() => handleCancelOrder(order._id)}
                      >
                        {cancellingId === order._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : null}
                        <span>
                          {cancellingId === order._id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {!loading && filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No orders found
          </h3>
          <p className="text-neutral-600 mb-6">
            {filterStatus === "all"
              ? "You haven't placed any orders yet."
              : `No orders with status "${filterStatus}" found.`}
          </p>
          <button
            className="btn-primary"
            type="button"
            onClick={() => router.push("/products")}
          >
            Start Shopping
          </button>
        </div>
      )}
    </div>
  );
};
