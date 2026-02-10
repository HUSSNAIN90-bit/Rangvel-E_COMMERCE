"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Package, Loader2 } from "lucide-react";
import {
  getOrderById,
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

function formatStatus(s: string) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : "Unknown";
}

function getStatusColor(status: string) {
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
}

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string | undefined;
  const [order, setOrder] = useState<UserOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("Invalid order");
      return;
    }
    setLoading(true);
    setError(null);
    getOrderById(id)
      .then(setOrder)
      .catch((err: { response?: { status: number } }) => {
        if (err.response?.status === 401) {
          router.replace("/login");
          return;
        }
        if (err.response?.status === 403 || err.response?.status === 404) {
          setError("Order not found.");
        } else {
          setError("Failed to load order.");
        }
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  const handleCancel = async () => {
    if (!id || !order) return;
    const status = (order.status || "").toLowerCase();
    if (status !== "pending") return;
    setCancelling(true);
    try {
      await cancelOrderApi(id);
      setOrder((o) =>
        o ? { ...o, status: "cancelled", isCancelled: true } : o
      );
    } catch (err: unknown) {
      const ax = err as { response?: { status: number; data?: { error?: string } } };
      if (ax.response?.status === 401) router.replace("/login");
      else alert(ax.response?.data?.error || "Failed to cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-10 w-10 animate-spin text-gold-600" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700"
        >
          <ArrowLeft className="h-4 w-4" /> Back to orders
        </Link>
        <p className="text-red-600">{error || "Order not found."}</p>
      </div>
    );
  }

  const isPending = (order.status || "").toLowerCase() === "pending";
  const isCancelled =
    (order.status || "").toLowerCase() === "cancelled" || order.isCancelled;

  return (
    <div className="space-y-6">
      <Link
        href="/dashboard/orders"
        className="inline-flex items-center gap-2 text-gold-600 hover:text-gold-700 font-medium"
      >
        <ArrowLeft className="h-4 w-4" /> Back to orders
      </Link>

      <div className="bg-white rounded-xl shadow-luxury overflow-hidden">
        <div className="p-6 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-playfair font-bold text-neutral-900">
              Order #{order.orderId ?? order._id}
            </h1>
            <p className="text-neutral-600">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
              order.status || ""
            )}`}
          >
            {formatStatus(order.status || "")}
          </span>
        </div>

        <div className="p-6 space-y-6">
          <section>
            <h2 className="text-lg font-semibold text-neutral-900 mb-3">
              Items
            </h2>
            <ul className="space-y-4">
              {(order.items || []).map((item, idx) => {
                const { name, price, image } = getProductDisplay(item);
                const qty = item.Quentity ?? 1;
                return (
                  <li
                    key={idx}
                    className="flex items-center gap-4 p-3 border border-neutral-200 rounded-lg"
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
                      <p className="font-medium text-neutral-900">{name}</p>
                      <p className="text-sm text-neutral-600">
                        Qty: {qty} • Size: {item.size} • Color: {item.color}
                      </p>
                    </div>
                    <p className="font-medium text-neutral-900">
                      ₨{(price * qty).toLocaleString()}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>

          {order.shippingAddress && (
            <section>
              <h2 className="text-lg font-semibold text-neutral-900 mb-2">
                Shipping address
              </h2>
              <p className="text-neutral-700">
                {order.shippingAddress.name}
                <br />
                {order.shippingAddress.address}, {order.shippingAddress.city}
                {order.shippingAddress.postalCode
                  ? ` ${order.shippingAddress.postalCode}`
                  : ""}
                <br />
                {order.shippingAddress.phoneNumber}
              </p>
            </section>
          )}

          {order.trackingNumber && (
            <section>
              <h2 className="text-lg font-semibold text-neutral-900 mb-2">
                Tracking
              </h2>
              <p className="text-neutral-700">
                {order.trackingNumber}
                {order.deliveredAt &&
                  ` • Delivered ${new Date(order.deliveredAt).toLocaleDateString()}`}
              </p>
            </section>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-neutral-200">
            <p className="text-lg font-bold text-neutral-900">
              Total: ₨{(order.totalPrice ?? 0).toLocaleString()}
            </p>
            {isPending && !isCancelled && (
              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelling}
                className="btn-outline text-red-600 border-red-300 hover:bg-red-50 flex items-center gap-2"
              >
                {cancelling ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : null}
                {cancelling ? "Cancelling..." : "Cancel order"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
