'use client';

import { useRef } from 'react';
import { useCartStore } from '../../lib/cartStore';

interface OrderReviewProps {
  onComplete: () => void;
  isProcessing?: boolean;
  orderData?: any;
}

export default function OrderReview({ onComplete, isProcessing = false, orderData }: OrderReviewProps) {
  const { items, getTotalPrice } = useCartStore();
  const termsRef = useRef<HTMLInputElement>(null);

  const shippingCost = getTotalPrice() >= 25000 ? 0 : 200;
  const tax = Math.round(getTotalPrice() * 0.05);
  const total = getTotalPrice() + shippingCost + tax;

  // Optionally, you can add a handler for the Place Order button to check terms
  const handlePlaceOrder = () => {
    if (termsRef.current && !termsRef.current.checked) {
      termsRef.current.focus();
      return;
    }
    onComplete();
  };

  return (
    <div className="bg-white rounded-xl shadow-luxury p-8 transition-all duration-500 animate-fade-in">
      <h2 className="text-2xl font-playfair font-semibold text-neutral-900 mb-6">
        Review Your Order
      </h2>

      <div className="space-y-6">
        {/* Order Items */}
        <div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Order Items</h3>
          <div className="space-y-4">
            {items.map((item: any) => (
              <div key={`${item.id}-${item.size}`} className="flex items-center space-x-4 p-4 bg-neutral-50 rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-900">{item.name}</h4>
                  <div className="text-sm text-neutral-600">
                    Size: {item.size} {item.color && `• Color: ${item.color}`}
                  </div>
                  <div className="text-sm text-neutral-600">
                    Quantity: {item.quantity}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-neutral-900">
                    ₨{(item.price * item.quantity).toLocaleString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping Information */}
        <div className="border-t border-neutral-200 pt-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Shipping Address</h3>
          <div className="bg-neutral-50 rounded-lg p-4">
            <div className="text-sm space-y-1">
              {orderData?.shipping ? (
                <>
                  <div className="font-medium">{orderData.shipping.firstName} {orderData.shipping.lastName}</div>
                  <div>{orderData.shipping.address}</div>
                  <div>{orderData.shipping.city}, {orderData.shipping.state} {orderData.shipping.postalCode}</div>
                  <div>{orderData.shipping.country}</div>
                  <div>Phone: {orderData.shipping.phone}</div>
                </>
              ) : (
                <>
                  <div className="font-medium">John Doe</div>
                  <div>123 Main Street</div>
                  <div>Karachi, Sindh 75500</div>
                  <div>Pakistan</div>
                  <div>Phone: +92 300 1234567</div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Payment Method */}
        <div className="border-t border-neutral-200 pt-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Payment Method</h3>
          <div className="bg-neutral-50 rounded-lg p-4">
            <div className="text-sm">
              {orderData?.payment ? (
                <>
                  <div className="font-medium">
                    {orderData.payment.paymentMethod === 'card' ? 'Credit/Debit Card' :
                     orderData.payment.paymentMethod === 'jazzcash' ? 'JazzCash' :
                     orderData.payment.paymentMethod === 'easypaisa' ? 'EasyPaisa' :
                     orderData.payment.paymentMethod === 'bank_transfer' ? 'Bank Transfer' :
                     'Payment Method'}
                  </div>
                  {orderData.payment.paymentMethod === 'card' && orderData.payment.cardDetails && (
                    <div>**** **** **** {orderData.payment.cardDetails.cardNumber.slice(-4)}</div>
                  )}
                  {(orderData.payment.paymentMethod === 'jazzcash' || orderData.payment.paymentMethod === 'easypaisa') && (
                    <div>Mobile: {orderData.payment.mobileNumber}</div>
                  )}
                  {orderData.payment.paymentMethod === 'bank_transfer' && (
                    <div>Bank Transfer - Manual Verification Required</div>
                  )}
                </>
              ) : (
                <>
                  <div className="font-medium">Credit Card</div>
                  <div>**** **** **** 1234</div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="border-t border-neutral-200 pt-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">Order Summary</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-medium">₨{getTotalPrice().toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Shipping</span>
              <span className="font-medium">
                {shippingCost === 0 ? 'Free' : `₨${shippingCost}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Tax</span>
              <span className="font-medium">₨{tax.toLocaleString()}</span>
            </div>
            <div className="border-t border-neutral-200 pt-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₨{total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Terms and Conditions */}
        <div className="border-t border-neutral-200 pt-6">
          <label className="flex items-start space-x-3">
            <input
              type="checkbox"
              className="mt-1 rounded border-neutral-300 text-gold-600 focus:ring-gold-500"
              required
              ref={termsRef}
            />
            <span className="text-sm text-neutral-600">
              I agree to the{' '}
              <a href="#" className="text-gold-600 hover:text-gold-700 underline">
                Terms and Conditions
              </a>{' '}
              and{' '}
              <a href="#" className="text-gold-600 hover:text-gold-700 underline">
                Privacy Policy
              </a>
            </span>
          </label>
        </div>

        <div className="flex justify-between pt-6">
          <button type="button" className="btn-secondary" disabled={isProcessing}>
            Back to Payment
          </button>
          <button 
            type="button" 
            onClick={handlePlaceOrder} 
            className="btn-primary"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Processing...</span>
              </div>
            ) : (
              'Place Order'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}