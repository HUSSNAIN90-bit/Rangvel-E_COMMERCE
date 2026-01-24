"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { fetchOrders } from "../../services/admin/fetchOrders";
import NProgress from "nprogress";
import { stat } from "fs";

// Replace with your actual Order type
type Order = any;

const PAGE_SIZE = 20;

type OrdersContextType = {
  orders: Order[];
  getOrders: (reset?: boolean) => Promise<void>;
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  hasMore: boolean;
  loading: boolean;
  percentDiff: number;
  totalOrders: number;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  status: string;
  setStatus: React.Dispatch<React.SetStateAction<string>>;
};

export const OrdersContext = createContext<OrdersContextType | null>(null);

export const useOrders = () => {
  const context = useContext(OrdersContext);
  if (!context)
    throw new Error("useOrders must be used within an OrdersProvider");
  return context;
};

export const OrdersProvider = ({ children }: { children: React.ReactNode }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [totalOrders, setTotalOrders] = useState(0);
  const [percentDiff, setPercentDiff] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");


  const getOrders = async (reset = false) => {
    if (loading) return; // Prevent concurrent fetches

    try {
      NProgress.start();
      setLoading(true);
      if (status) {
        const currentSkip = reset ? 0 : skip;
        const res = await fetchOrders({
          limit: PAGE_SIZE,
          skip: currentSkip,
          search,
          status,
        });

        const newOrders = res.orders || [];

        console.log(newOrders.length);

        setOrders((prev: Order[]) =>
          reset
            ? newOrders
            : [
                ...prev,
                ...newOrders.filter((o) => !prev.some((p) => p._id === o._id)),
              ]
        );

        if (reset) {
          setSkip(PAGE_SIZE);
        } else {
          setSkip(currentSkip + PAGE_SIZE);
        }

        setHasMore(newOrders.length === PAGE_SIZE);

        if (typeof res.totalOrders === "number")
          setTotalOrders(res.totalOrders);
        if (typeof res.percentDiff === "number")
          setPercentDiff(res.percentDiff);
      }
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setLoading(false);
      NProgress.done();
    }
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        setOrders,
        getOrders,
        hasMore,
        loading,
        percentDiff,
        totalOrders,
        search,
        setSearch,
        status,
        setStatus,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};
