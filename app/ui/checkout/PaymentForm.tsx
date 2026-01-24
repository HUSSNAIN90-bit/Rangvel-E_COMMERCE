"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, Smartphone, Building, Lock } from "lucide-react";

type PaymentFormProps = {
  onComplete: (data: any) => void;
};

export function PaymentForm({ onComplete }: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [formData, setFormData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
    saveCard: false,
    mobileNumber: "",
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (paymentMethod === "jazzcash" || paymentMethod === "easypaisa") {
      onComplete({ method: paymentMethod, mobileNumber: formData.mobileNumber });
    } else {
      onComplete({ method: paymentMethod, ...formData });
    }
  };

  const handleInputChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const paymentMethods = [
    {
      id: "card",
      name: "Credit/Debit Card",
      icon: CreditCard,
      description: "Visa, Mastercard, American Express",
    },
    {
      id: "jazzcash",
      name: "JazzCash",
      icon: Smartphone,
      description: "Mobile wallet payment",
    },
    {
      id: "easypaisa",
      name: "EasyPaisa",
      icon: Smartphone,
      description: "Mobile wallet payment",
    },
    {
      id: "bank",
      name: "Bank Transfer",
      icon: Building,
      description: "Direct bank transfer",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl shadow-luxury p-8"
    >
      <h2 className="text-2xl font-playfair font-semibold text-neutral-900 mb-6">
        Payment Information
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Payment Method Selection */}
        <div>
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Choose Payment Method
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paymentMethods.map((method) => {
              const Icon = method.icon;
              return (
                <label
                  key={method.id}
                  className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all duration-300 ${
                    paymentMethod === method.id
                      ? "border-gold-500 bg-gold-50"
                      : "border-neutral-300 hover:border-gold-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="sr-only"
                  />
                  <Icon
                    className={`h-6 w-6 mr-3 ${
                      paymentMethod === method.id
                        ? "text-gold-600"
                        : "text-neutral-500"
                    }`}
                  />
                  <div>
                    <div className="font-medium text-neutral-900">
                      {method.name}
                    </div>
                    <div className="text-sm text-neutral-600">
                      {method.description}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Card Payment Form */}
        {paymentMethod === "card" && (
          <div className="space-y-6">
            <div>
              <label
                htmlFor="cardholderName"
                className="block text-sm font-medium text-neutral-700 mb-2"
              >
                Cardholder Name *
              </label>
              <input
                type="text"
                id="cardholderName"
                name="cardholderName"
                value={formData.cardholderName}
                onChange={handleInputChange}
                className="input-luxury"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label
                htmlFor="cardNumber"
                className="block text-sm font-medium text-neutral-700 mb-2"
              >
                Card Number *
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="cardNumber"
                  name="cardNumber"
                  value={formData.cardNumber}
                  onChange={handleInputChange}
                  className="input-luxury pl-12"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  required
                />
                <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="expiryDate"
                  className="block text-sm font-medium text-neutral-700 mb-2"
                >
                  Expiry Date *
                </label>
                <input
                  type="text"
                  id="expiryDate"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                  className="input-luxury"
                  placeholder="MM/YY"
                  maxLength={5}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="cvv"
                  className="block text-sm font-medium text-neutral-700 mb-2"
                >
                  CVV *
                </label>
                <input
                  type="text"
                  id="cvv"
                  name="cvv"
                  value={formData.cvv}
                  onChange={handleInputChange}
                  className="input-luxury"
                  placeholder="123"
                  maxLength={4}
                  required
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="saveCard"
                name="saveCard"
                checked={formData.saveCard}
                onChange={handleInputChange}
                className="rounded border-neutral-300 text-gold-600 focus:ring-gold-500"
              />
              <label
                htmlFor="saveCard"
                className="ml-2 text-sm text-neutral-700"
              >
                Save this card for future purchases
              </label>
            </div>
          </div>
        )}

        {/* Mobile Wallet Forms */}
        {(paymentMethod === "jazzcash" || paymentMethod === "easypaisa") && (
          <div>
            <label
              htmlFor="mobileNumber"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Mobile Number *
            </label>
            <div className="relative">
              <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="tel"
                id="mobileNumber"
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleInputChange}
                className="input-luxury pl-10"
                placeholder="03XX XXXXXXX"
                required
              />
            </div>
            <p className="mt-2 text-sm text-neutral-600">
              You will receive a payment request on your{" "}
              {paymentMethod === "jazzcash" ? "JazzCash" : "EasyPaisa"} app
            </p>
          </div>
        )}

        {/* Bank Transfer */}
        {paymentMethod === "bank" && (
          <div className="bg-neutral-50 rounded-lg p-6">
            <h4 className="font-semibold text-neutral-900 mb-4">
              Bank Transfer Details
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Bank Name:</span>
                <span className="font-medium">Habib Bank Limited</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Account Title:</span>
                <span className="font-medium">RANGVEL (PVT) LTD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Account Number:</span>
                <span className="font-medium">1234567890123456</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">IBAN:</span>
                <span className="font-medium">PK12HABB1234567890123456</span>
              </div>
            </div>
            <p className="mt-4 text-sm text-neutral-600">
              Please transfer the amount and upload the receipt in the next step.
            </p>
          </div>
        )}

        {/* Security Notice */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Lock className="h-5 w-5 text-green-600" />
            <div>
              <div className="font-medium text-green-900">Secure Payment</div>
              <div className="text-sm text-green-700">
                Your payment information is encrypted and secure
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <button type="button" className="btn-secondary">
            Back to Shipping
          </button>
          <button type="submit" className="btn-primary">
            Review Order
          </button>
        </div>
      </form>
    </motion.div>
  );
}