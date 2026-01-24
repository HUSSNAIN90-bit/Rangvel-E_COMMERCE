"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore } from '../lib/cartStore';

export default function CheckoutRedirect() {
  const router = useRouter();
  const { items } = useCartStore();

  useEffect(() => {
    // Redirect to the proper checkout route
    if (items.length > 0) {
      router.push('/checkout/order/current');
    } else {
      router.push('/cart');
    }
  }, [router, items.length]);

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-neutral-600">Redirecting to checkout...</p>
      </div>
    </div>
  );
}
