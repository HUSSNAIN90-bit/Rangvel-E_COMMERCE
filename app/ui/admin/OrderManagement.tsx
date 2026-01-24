"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Eye, Package, Truck } from "lucide-react";
import { useOrders } from "@/app/lib/contexts/admin/OrdersContext";
import OrderDetailView from "./OrderDetailView";
import { updateOrder } from "@/app/lib/services/admin/fetchOrders";
import { a } from "framer-motion/client";
import Loader from "./loader";
import { stat } from "fs";

function OrderManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const {
    orders,
    getOrders,
    setOrders,
    hasMore,
    loading,
    setStatus,
    setSearch,
    search,
    status,
  } = useOrders();
  const [view, setView] = useState(false);
  const [orderViewDetail, setOrderViewDetail] = useState<Object>();
  const inputRef = useRef<HTMLInputElement>(null);

  // Handle Enter key to trigger search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (document.activeElement === inputRef.current && e.key === "Enter") {
        setSearch(searchTerm);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [searchTerm, setSearch]);

  // Infinite scroll observer
  const observer = useRef<IntersectionObserver | null>(null);
  const lastOrderRef = useCallback(
    (node: HTMLTableRowElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          getOrders();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, hasMore, getOrders]
  );
  useEffect(() => {
    getOrders(true);
  }, [status, search]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-neutral-100 text-neutral-800";
    }
  };

  const onClose = (order: Object) => {
    setOrderViewDetail(order);
    setView(!view);
  };

  const handleUpdateOrder = async ({
    id,
    data,
  }: {
    id: String;
    data: object;
  }) => {
    try {
      const res = await updateOrder(data, id);
      if (res.status === "success") {
        // Update order in-place
        setOrders((prev) =>
          prev.map((order) =>
            order._id === id
              ? { ...order, ...data, status: data.status }
              : order
          )
        );
        setView(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filterOrders = (customStatus?: string) => {
    const statusVal =
      typeof customStatus === "string" ? customStatus : filterStatus;
    setStatus(statusVal);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-playfair font-bold text-neutral-900">
          Order Management
        </h1>
        <p className="text-neutral-600">Track and manage customer orders</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-luxury p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                ref={inputRef}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
              />
            </div>
          </div>

          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value.toLowerCase());
              filterOrders(e.target.value.toLowerCase());
            }}
            className="border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button className="btn-outline flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-xl shadow-luxury overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Order ID
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Customer
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Date
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Items
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Amount
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Status
                </th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => {
                const isLast = idx === orders.length - 1;
                return (
                  <tr
                    key={order.orderId}
                    ref={isLast ? lastOrderRef : null}
                    className="border-b border-neutral-100"
                  >
                    <td className="py-4 px-6 font-medium text-neutral-900">
                      #{order.orderId}
                    </td>
                    <td className="py-4 px-6">
                      <div>
                        <div className="font-medium text-neutral-900">
                          {order.user.name}
                        </div>
                        <div className="text-sm text-neutral-600">
                          {order.user.email}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : ""}
                    </td>
                    <td className="py-4 px-6 text-neutral-600">
                      {order.totalItems ?? order.items.length}
                    </td>
                    <td className="py-4 px-6 font-medium text-neutral-900">
                      ₨{order.totalPrice.toLocaleString()}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-2 justify-start">
                        <button
                          onClick={() => onClose(order)}
                          className="p-2 text-neutral-600 cursor-pointer hover:text-blue-600 transition-colors duration-300 flex items-center gap-1 text-center"
                        >
                          <Eye className="h-4 w-4 text-blue-600" />
                          view
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
      {view && (
        <OrderDetailView
          order={orderViewDetail}
          onClose={() => setView(false)}
          updateOrder={handleUpdateOrder}
        />
      )}
      {loading && (
        <div className="flex items-center justify-center py-6">
          <Loader />
        </div>
      )}
      {orders.length === 0 && !loading && (
        <div className="text-center text-neutral-500 py-10">
          No orders found
        </div>
      )}
    </div>
  );
}

export default OrderManagement;
