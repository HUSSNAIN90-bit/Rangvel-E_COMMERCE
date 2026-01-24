"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, User } from "lucide-react";

type ShippingFormProps = {
  onComplete: (data: any) => void;
};

export function ShippingForm({ onComplete }: ShippingFormProps) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Pakistan",
    deliveryInstructions: "",
    shippingMethod: "standard",
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onComplete(formData);
  };

  const handleInputChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "radio" ? value : value,
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl shadow-luxury p-8"
    >
      <h2 className="text-2xl font-playfair font-semibold text-neutral-900 mb-6">
        Shipping Information
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personal Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="firstName"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              First Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="lastName"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Last Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Phone Number *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                required
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Street Address *
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
              placeholder="House number, street name"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label
              htmlFor="city"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              City *
            </label>
            <input
              type="text"
              id="city"
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="input-luxury"
              required
            />
          </div>

          <div>
            <label
              htmlFor="state"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              State/Province *
            </label>
            <select
              id="state"
              name="state"
              value={formData.state}
              onChange={handleInputChange}
              className="input-luxury"
              required
            >
              <option value="">Select State</option>
              <option value="Punjab">Punjab</option>
              <option value="Sindh">Sindh</option>
              <option value="KPK">Khyber Pakhtunkhwa</option>
              <option value="Balochistan">Balochistan</option>
              <option value="Gilgit-Baltistan">Gilgit-Baltistan</option>
              <option value="AJK">Azad Jammu & Kashmir</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="postalCode"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Postal Code *
            </label>
            <input
              type="text"
              id="postalCode"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleInputChange}
              className="input-luxury"
              required
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="deliveryInstructions"
            className="block text-sm font-medium text-neutral-700 mb-2"
          >
            Delivery Instructions (Optional)
          </label>
          <textarea
            id="deliveryInstructions"
            name="deliveryInstructions"
            value={formData.deliveryInstructions}
            onChange={handleInputChange}
            rows={3}
            className="input-luxury resize-none"
            placeholder="Any special instructions for delivery..."
          />
        </div>

        {/* Shipping Options */}
        <div className="border-t border-neutral-200 pt-6">
          <h3 className="text-lg font-semibold text-neutral-900 mb-4">
            Shipping Method
          </h3>
          <div className="space-y-3">
            <label className="flex items-center p-4 border border-neutral-300 rounded-lg cursor-pointer hover:border-gold-400 transition-colors duration-300">
              <input
                type="radio"
                name="shippingMethod"
                value="standard"
                className="text-gold-600 focus:ring-gold-500"
                checked={formData.shippingMethod === "standard"}
                onChange={handleInputChange}
              />
              <div className="ml-3 flex-1">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-neutral-900">
                      Standard Delivery
                    </div>
                    <div className="text-sm text-neutral-600">
                      3-5 business days
                    </div>
                  </div>
                  <div className="font-semibold text-neutral-900">₨200</div>
                </div>
              </div>
            </label>

            <label className="flex items-center p-4 border border-neutral-300 rounded-lg cursor-pointer hover:border-gold-400 transition-colors duration-300">
              <input
                type="radio"
                name="shippingMethod"
                value="express"
                className="text-gold-600 focus:ring-gold-500"
                checked={formData.shippingMethod === "express"}
                onChange={handleInputChange}
              />
              <div className="ml-3 flex-1">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium text-neutral-900">
                      Express Delivery
                    </div>
                    <div className="text-sm text-neutral-600">
                      1-2 business days
                    </div>
                  </div>
                  <div className="font-semibold text-neutral-900">₨500</div>
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="btn-primary">
            Continue to Payment
          </button>
        </div>
      </form>
    </motion.div>
  );
}