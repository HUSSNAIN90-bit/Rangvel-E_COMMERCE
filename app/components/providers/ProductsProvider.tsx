"use client";

import { ProductsProvider as ClientProductsProvider } from "../../lib/contexts/client/ProductsContext";


// import type { ProductsContextType } from "../../lib/contexts/ProductsContext";

export default function ProductsProvider({ children }: { children: React.ReactNode; }) {

  return (
    <ClientProductsProvider>
      {children}
    </ClientProductsProvider>
  );
}