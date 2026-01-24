"use client";

import { OrdersContext } from "@/app/lib/contexts/admin/OrdersContext";
import { ProductsContext } from "../../lib/contexts/admin/ProductsContext";


// import type { ProductsContextType } from "../../lib/contexts/ProductsContext";

export default function OrdersProvider({ children }: { children: React.ReactNode; }) {

  return (
    <OrdersContext>
      {children}
    </OrdersContext>
  );
}