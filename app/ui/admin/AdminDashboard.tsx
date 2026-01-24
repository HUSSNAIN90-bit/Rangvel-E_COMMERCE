"use client";
import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAdminDashoard } from "@/app/lib/services/admin/adminHandling";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from "lucide-react";
import { useProducts } from "@/app/lib/contexts/admin/ProductsContext";
import { useOrders } from "@/app/lib/contexts/admin/OrdersContext";
import { isAdminLogin } from "@/app/lib/services/admin/adminHandling";
import Link from "next/link";
type Stat = {
  name: string;
  value: string;
  change: string;
  changeType: string;
  icon: string;
};

export const AdminDashboard: React.FC = () => {
  const { orders, getOrders, totalOrders, percentDiff } = useOrders();
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrders(true);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await getAdminDashoard();
        setStats(res.stats || []);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "DollarSign":
        return DollarSign;
      case "ShoppingCart":
        return ShoppingCart;
      case "Package":
        return Package;
      case "Users":
        return Users;
      default:
        return DollarSign;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-playfair font-bold text-neutral-900">
          Dashboard
        </h1>
        <p className="text-neutral-600">
          Welcome back! Here's what's happening with your store.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading
          ? // Loading skeleton
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-luxury p-6 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                    <div className="h-8 bg-gray-200 rounded w-20"></div>
                  </div>
                  <div className="p-3 bg-gray-200 rounded-lg w-12 h-12"></div>
                </div>
              </div>
            ))
          : stats.map((stat, index) => {
              const Icon = getIconComponent(stat.icon);
              return (
                <motion.div
                  key={stat.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-white rounded-xl shadow-luxury p-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-neutral-600">
                        {stat.name}
                      </p>
                      <p className="text-2xl font-bold text-neutral-900">
                        {stat.value}
                      </p>
                    </div>
                    <div className="p-3 bg-gold-100 rounded-lg">
                      <Icon className="h-6 w-6 text-gold-600" />
                    </div>
                  </div>
                  <div className="mt-4 flex items-center">
                    {stat.changeType === "increase" ? (
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-red-500" />
                    )}
                    <span
                      className={`ml-2 text-sm font-medium ${
                        stat.changeType === "increase"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {stat.change}
                    </span>
                    <span className="ml-2 text-sm text-neutral-500">
                      from last month
                    </span>
                  </div>
                </motion.div>
              );
            })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="bg-white rounded-xl shadow-luxury p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-neutral-900">
            Recent Orders
          </h2>
          <Link href={'/admin/orders'} className="text-gold-600 hover:text-gold-700 font-medium text-sm">
            View All
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-200">
                <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                  Order ID
                </th>
                <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                  Customer
                </th>
                <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                  Amount
                </th>
                <th className="text-left py-3 px-4 font-semibold text-neutral-900">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.orderId} className="border-b border-neutral-100">
                  <td className="py-3 px-4 font-medium text-neutral-900">
                    #{order.orderId}
                  </td>
                  <td className="py-3 px-4 text-neutral-600">
                    {order.user.name}
                  </td>
                  <td className="py-3 px-4 font-medium text-neutral-900">
                    ₨{order.totalPrice.toLocaleString()}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        order.status === "delivered"
                          ? "bg-green-100 text-green-800"
                          : order.status === "pending"
                          ? "bg-orange-100 text-orange-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};
