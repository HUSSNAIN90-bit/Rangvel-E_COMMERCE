"use client";

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { CheckoutSteps } from '../../../ui/checkout/CheckoutSteps';
import { ShippingForm } from '../../../ui/checkout/ShippingForm';
import { PaymentForm } from '../../../ui/checkout/PaymentForm';
import OrderReview from '../../../ui/checkout/OrderReview';
import { OrderConfirmation } from '../../../ui/checkout/OrderConfirmation';
import { useCartStore } from '../../../lib/cartStore';

interface OrderData {
  shipping: any;
  payment: any;
  cartItems: any[];
  isComplete: boolean;
  orderId?: string;
  paymentId?: string;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, fetchCart } = useCartStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [cartLoaded, setCartLoaded] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const [orderData, setOrderData] = useState<OrderData>({
    shipping: {},
    payment: {},
    cartItems: [],
    isComplete: false
  });

  // Load cart on mount
  useEffect(() => {
    const loadCart = async () => {
      try {
        await fetchCart();
        setCartLoaded(true);
        setIsLoading(false);
        setCartError(null);
      } catch (error) {
        console.error('Failed to load cart:', error);
        setCartLoaded(true);
        setIsLoading(false);
        setCartError(error instanceof Error ? error.message : 'Failed to load cart');
        // Don't redirect immediately on error, let user see the issue
      }
    };
    
    loadCart();
  }, [fetchCart]);

  // Update order data when items change
  useEffect(() => {
    setOrderData(prev => ({ ...prev, cartItems: items }));
  }, [items]);

  // Handle empty cart redirect (but only after cart is loaded)
  useEffect(() => {
    if (cartLoaded && items.length === 0) {
      const timer = setTimeout(() => {
        router.push('/cart');
      }, 2000); // Give user time to see what happened
      
      return () => clearTimeout(timer);
    }
  }, [cartLoaded, items.length, router]);

  const handleStepComplete = async (step: number, data: any) => {
    setOrderData(prev => ({
      ...prev,
      [step === 1 ? 'shipping' : 'payment']: data
    }));

    if (step < 3) {
      setCurrentStep(step + 1);
    } else if (step === 3) {
      // Process payment and create order
      await handleOrderCreation();
    }
  };

  const handleOrderCreation = async () => {
    setIsProcessing(true);
    try {
      // Prepare order data
      const orderPayload = {
        items: orderData.cartItems.map(item => ({
          product: item.productId._id || item.productId,
          quantity: item.quantity,
          color: item.color,
          size: item.size,
        })),
        shippingAddress: orderData.shipping,
        billingAddress: orderData.shipping, // Using shipping as billing for now
        ...orderData.payment,
      };

      // Make API call to create order with payment
      const response = await fetch('/api/payment/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(orderPayload),
      });

      const result = await response.json();

      if (result.success) {
        // Clear cart
        clearCart();
        
        // Set order data
        setOrderData(prev => ({
          ...prev,
          isComplete: true,
          orderId: result.order.orderId,
          paymentId: result.payment._id,
        }));

        // Handle redirects for mobile wallet payments
        if (result.redirectUrl) {
          window.location.href = result.redirectUrl;
          return;
        }

        // Handle bank transfer verification requirement
        if (result.requiresVerification) {
          setCurrentStep(4);
          return;
        }

        // Move to confirmation
        setCurrentStep(4);
      } else {
        throw new Error(result.error || 'Order creation failed');
      }
    } catch (error) {
      console.error('Order creation error:', error);
      alert('Order creation failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <ShippingForm onComplete={(data) => handleStepComplete(1, data)} />;
      case 2:
        return <PaymentForm onComplete={(data) => handleStepComplete(2, data)} />;
      case 3:
        return (
          <OrderReview 
            onComplete={() => handleStepComplete(3, {})} 
            isProcessing={isProcessing}
            orderData={orderData}
          />
        );
      case 4:
        return <OrderConfirmation orderData={orderData} />;
      default:
        return null;
    }
  };

  if (orderData.isComplete) {
    return <OrderConfirmation orderData={orderData} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-gold-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading checkout...</p>
          <p className="text-sm text-neutral-500 mt-2">Cart items: {items.length}</p>
        </div>
      </div>
    );
  }

  if (cartError) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-neutral-900 mb-2">Unable to Load Cart</h2>
          <p className="text-neutral-600 mb-4">{cartError}</p>
          <div className="space-y-2">
            <button 
              onClick={() => window.location.reload()} 
              className="btn-primary w-full"
            >
              Try Again
            </button>
            <button 
              onClick={() => router.push('/cart')} 
              className="btn-secondary w-full"
            >
              Go to Cart
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Debug info in development
  if (process.env.NODE_ENV === 'development') {
    console.log('Checkout Debug:', {
      cartLoaded,
      itemsLength: items.length,
      currentStep,
      isLoading,
      orderData
    });
  }

  // Show empty cart message if cart is loaded but empty
  if (cartLoaded && items.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-neutral-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="h-12 w-12 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5M7 13l2.5 5m6-5v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-6m8 0V9a2 2 0 00-2-2H9a2 2 0 00-2 2v4.01" />
            </svg>
          </div>
          <h2 className="text-2xl font-playfair font-bold text-neutral-900 mb-4">
            Your cart is empty
          </h2>
          <p className="text-neutral-600 mb-8">
            Looks like you haven't added any items to your cart yet.
          </p>
          <button 
            onClick={() => router.push('/products')} 
            className="btn-primary"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-playfair font-bold text-neutral-900 mb-8 text-center">
            Checkout
          </h1>

          <CheckoutSteps currentStep={currentStep} />

          <div className="mt-8">
            {renderStepContent()}
          </div>
        </motion.div>
      </div>
    </div>
  );
}