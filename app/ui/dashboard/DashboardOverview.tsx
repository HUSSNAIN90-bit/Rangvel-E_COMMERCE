"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Package,
  Heart,
  MapPin,
  Clock,
  Star,
  TrendingUp,
  Settings,
} from "lucide-react";
import { useAuthStore } from "@/app/lib/authStore";
import { useWishlistStore } from "@/app/lib/wishlistStore";
import { getMyOrders } from "@/app/lib/services/client/orderApi";
import { getAddresses } from "@/app/lib/services/client/addressApi";
import type { UserOrder } from "@/app/lib/services/client/orderApi";

interface OrderItem {
  Quentity?: number;
}

export const DashboardOverview: React.FC = () => {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items: wishlistItems } = useWishlistStore();
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [addressCount, setAddressCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      const list = await getMyOrders();
      setOrders(list);
    } catch (err: unknown) {
      const ax = err as { response?: { status: number } };
      if (ax.response?.status === 401) router.replace("/login");
      else setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    getAddresses()
      .then((list) => setAddressCount(list.length))
      .catch(() => setAddressCount(0));
  }, []);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => (o.status || "").toLowerCase() === "pending").length;
  const totalSpent = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const wishlistCount = wishlistItems.length;

  const stats = [
    { name: "Total Orders", value: String(totalOrders), icon: Package, color: "blue" },
    { name: "Wishlist Items", value: String(wishlistCount), icon: Heart, color: "red" },
    { name: "Saved Addresses", value: String(addressCount), icon: MapPin, color: "green" },
    { name: "Pending Orders", value: String(pendingOrders), icon: Clock, color: "orange" },
  ];

  const recentOrders = orders.slice(0, 3);

  const getStatusClasses = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  const getItemsCount = (order: UserOrder) =>
    order.items?.reduce((sum, item) => sum + (item.Quentity || 1), 0) || 0;

  const formatStatus = (status: string) =>
    status ? status.charAt(0).toUpperCase() + status.slice(1) : '';

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-[#d97706] to-[#f59e0b] rounded-2xl p-8 text-white"
      >
        <h1 className="text-3xl font-playfair font-bold mb-2">
          Welcome back, {user?.name || 'Guest'}!
        </h1>
        <p className="text-gold-100 mb-6">
          Here's what's happening with your account today.
        </p>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Star className="h-5 w-5 text-gold-200" />
            <span className="text-sm">
              {totalOrders >= 5 ? 'VIP Member' : 'Member'}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-gold-200" />
            <span className="text-sm">
              ₨{totalSpent.toLocaleString()} Total Spent
            </span>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-luxury p-6"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                  <Icon className={`h-6 w-6 text-${stat.color}-600`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-neutral-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="bg-white rounded-xl shadow-luxury p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-neutral-900">Recent Orders</h2>
          <Link
            href="/dashboard/orders"
            className="text-gold-600 hover:text-gold-700 font-medium text-sm"
          >
            View All
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-neutral-500">Loading your recent orders...</p>
        ) : recentOrders.length === 0 ? (
          <p className="text-sm text-neutral-500">You have no recent orders yet.</p>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order._id || order.orderId}
                className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:border-gold-300 transition-colors duration-300"
              >
                <div>
                  <div className="font-semibold text-neutral-900">
                    #{order.orderId || order._id}
                  </div>
                  <div className="text-sm text-neutral-600">
                    {new Date(order.createdAt).toLocaleDateString()} •{' '}
                    {getItemsCount(order)} item{getItemsCount(order) > 1 ? 's' : ''}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-neutral-900">
                    ₨{order.totalPrice.toLocaleString()}
                  </div>
                  <div
                    className={`text-sm px-2 py-1 rounded-full ${getStatusClasses(
                      order.status
                    )}`}
                  >
                    {formatStatus(order.status)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <Link
          href="/products"
          className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-lg transition-all duration-300 text-center group"
        >
          <div className="w-12 h-12 bg-gold-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gold-200 transition-colors duration-300">
            <Package className="h-6 w-6 text-gold-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 mb-2">Shop New Arrivals</h3>
          <p className="text-sm text-neutral-600">Discover our latest collection</p>
        </Link>

        <Link
          href="/dashboard/wishlist"
          className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-lg transition-all duration-300 text-center group"
        >
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-red-200 transition-colors duration-300">
            <Heart className="h-6 w-6 text-red-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 mb-2">View Wishlist</h3>
          <p className="text-sm text-neutral-600">
            {wishlistCount === 0
              ? "Save items you love"
              : `${wishlistCount} item${wishlistCount !== 1 ? "s" : ""} waiting for you`}
          </p>
        </Link>

        <Link
          href="/dashboard/profile"
          className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-lg transition-all duration-300 text-center group"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors duration-300">
            <Settings className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 mb-2">Update Profile</h3>
          <p className="text-sm text-neutral-600">Manage your account settings</p>
        </Link>
      </motion.div>
    </div>
  );
};