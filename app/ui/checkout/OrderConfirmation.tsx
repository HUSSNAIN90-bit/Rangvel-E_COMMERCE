"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Download, Mail, Truck } from 'lucide-react';
import Link from 'next/link';

interface OrderConfirmationProps {
  orderData?: {
    orderId?: string;
    paymentId?: string;
    shipping?: any;
    payment?: any;
  };
}

export const OrderConfirmation: React.FC<OrderConfirmationProps> = ({ orderData }) => {
  const orderNumber = orderData?.orderId || 'RNG-' + Math.random().toString(36).substr(2, 9).toUpperCase();

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto bg-white rounded-2xl shadow-luxury p-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="h-12 w-12 text-green-600" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl font-playfair font-bold text-neutral-900 mb-4"
        >
          Order Confirmed!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-lg text-neutral-600 mb-8"
        >
          Thank you for your purchase. Your order has been successfully placed and is being processed.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gold-50 border border-gold-200 rounded-lg p-6 mb-8"
        >
          <div className="text-sm text-gold-800 mb-2">Order Number</div>
          <div className="text-2xl font-bold text-gold-900">{orderNumber}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <div className="text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Mail className="h-6 w-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">Email Confirmation</h3>
            <p className="text-sm text-neutral-600">
              Order details sent to your email
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Truck className="h-6 w-6 text-orange-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">Processing</h3>
            <p className="text-sm text-neutral-600">
              Your order is being prepared
            </p>
          </div>

          <div className="text-center">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Download className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="font-semibold text-neutral-900 mb-2">Receipt</h3>
            <p className="text-sm text-neutral-600">
              Download your receipt
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/dashboard/orders" className="btn-primary">
              Track Your Order
            </Link>
            <button className="btn-secondary flex items-center justify-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Download Receipt</span>
            </button>
          </div>

          <Link
            href="/products"
            className="inline-block text-gold-600 hover:text-gold-700 font-medium"
          >
            Continue Shopping
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-8 pt-8 border-t border-neutral-200 text-sm text-neutral-600"
        >
          <p>
            Need help? Contact our customer service at{' '}
            <a href="mailto:support@rangvel.com" className="text-gold-600 hover:text-gold-700">
              support@rangvel.com
            </a>{' '}
            or call{' '}
            <a href="tel:+923001234567" className="text-gold-600 hover:text-gold-700">
              +92 300 1234567
            </a>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};