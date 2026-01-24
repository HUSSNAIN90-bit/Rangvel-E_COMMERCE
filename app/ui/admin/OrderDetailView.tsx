"use client";
import React from "react";
import { XCircle } from "lucide-react"; // or your icon library
import { stat } from "fs";

type Order = {
  orderId: string | number;
  _id: string | number;
  user: {
    email: string;
  };
  shippingAddress: {
    phoneNumber: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
    name: string;
  };
  billingAddress: {
    phoneNumber: string;
    address: string;
    city: string;
    country: string;
    postalCode: string;
    name: string;
  };
  items: [
    {
      _id: string | number;
      product: {
        name: string;
        price: number;
        category: string;
        image: string;
        _id: string | number;
      };
      Quentity: number;
      size: string;
      color: string;
      discount: number;
      discountedPrice: number;
    }
  ];
  trackingNumber: number;
  deliveryPartner: string;
  deliveredAt: Date;
  totalPrice: number;
  status: string;
  discount: number;
  discountedPrice: number;
};
interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
  updateOrder: (args: { id: string | number; data: object }) => void;
}

// Helper to safely format price
function formatPrice(val: number | undefined | null) {
  if (typeof val === "number" && !isNaN(val)) {
    return val.toLocaleString();
  }
  return "0";
}

const OrderDetailView: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  updateOrder,
}) => {
  const [status, setStatus] = React.useState(order.status);
  const [trackingId, setTrackingId] = React.useState<string | number>(
    order.trackingNumber
  );
  const [deliveryPartner, setDeliveryPartner] = React.useState<string>(
    order.deliveryPartner
  );
  const [deliveryDate, setDeliveryDate] = React.useState<Date | null>(
    order.deliveredAt ? new Date(order.deliveredAt) : null
  );
  const handleUpdateOrder = () => {
    const data = {
      status,
      trackingNumber: trackingId,
      deliveryPartner,
      deliveredAt: deliveryDate,
    };
    updateOrder({ id: order._id, data: data });
  };
  return (
    <div className="fixed w-screen h-screen top-0 left-0  flex items-center justify-center bg-[#00000046] z-[1000]">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Order Details - #{order.orderId}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
            aria-label="Close"
          >
            <XCircle className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Customer Info */}
          {order.billingAddress.name !== order.shippingAddress.name && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">
                Billing Information
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p>
                  <strong>Name:</strong> {order.billingAddress.name}
                </p>
                <p>
                  <strong>Phone:</strong> {order.billingAddress.phoneNumber}
                </p>
                <p>
                  <strong>City:</strong> {order.billingAddress.city}
                </p>
                <p>
                  <strong>Country:</strong> {order.billingAddress.country}
                </p>
                <p>
                  <strong>Postal-Code:</strong>{" "}
                  {order.billingAddress.postalCode}
                </p>
                <p>
                  <strong>Address:</strong> {order.billingAddress.address}
                </p>
              </div>
            </div>
          )}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">
              Shipping Information
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p>
                <strong>Name:</strong> {order.shippingAddress.name}
              </p>
              <p>
                <strong>Phone:</strong> {order.shippingAddress.phoneNumber}
              </p>
              <p>
                <strong>City:</strong> {order.shippingAddress.city}
              </p>
              <p>
                <strong>Country:</strong> {order.shippingAddress.country}
              </p>
              <p>
                <strong>Postal-Code:</strong> {order.shippingAddress.postalCode}
              </p>
              <p>
                <strong>Address:</strong> {order.shippingAddress.address}
              </p>
            </div>
          </div>

          {/* Order Items */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Order Items</h3>
            <div className="space-y-3">
              {order.items.map((item) => {
                // Use product.price instead of item.price
                const basePrice = item.product?.price ?? 0;
                const discountedPrice =
                  item.discount && item.discount > 0
                    ? item.discountedPrice
                      ? item.discountedPrice
                      : basePrice * (1 - item.discount / 100)
                    : basePrice;
                const totalPrice =
                  item.discount && item.discount > 0
                    ? item.discountedPrice
                      ? item.discountedPrice * item.Quentity
                      : (basePrice * (1 - item.discount / 100)) * item.Quentity
                    : basePrice * item.Quentity;
                return (
                  <div
                    key={item._id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex gap-3 items-center">
                      <div className="w-[100px] h-[100px] relative bg-gray-400 rounded-md overflow-hidden">
                        <img
                          src={`http://localhost:5000${item.product.image}`}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium">{item.product.name}</p>
                        <p className="text-sm text-gray-600">
                          Quantity: {item.Quentity}
                        </p>
                        <div className="flex gap-2 items-center">
                          <p className="text-sm text-gray-600">
                            Size: {item.size}
                          </p>
                          <p className="text-sm text-gray-600">
                            Color: {item.color}
                          </p>
                        </div>
                        {item.discount && item.discount > 0 ? (
                          <div className="text-xs text-green-600">
                            Discount: {item.discount}%<br />
                            <span className="line-through text-gray-400">
                              ₹{formatPrice(basePrice * item.Quentity)}
                            </span>
                            <span className="ml-2 font-bold">
                              ₹{formatPrice(
                                item.discountedPrice
                                  ? item.discountedPrice * item.Quentity
                                  : (basePrice * (1 - item.discount / 100)) *
                                    item.Quentity
                              )}
                            </span>
                          </div>
                        ) : (
                          <div className="text-xs">
                            Price: ₹{formatPrice(basePrice)}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="font-semibold">
                      ₹
                      {formatPrice(totalPrice)}
                    </p>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Total:</span>
                <span className="font-bold text-lg text-primary-600">
                  ₹{formatPrice(order.totalPrice)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 w-full">
            <h3 className="font-semibold text-gray-900 mb-3">Update Status</h3>
            <div className="flex space-x-2">
              {["pending", "shipped", "delivered", "cancelled"].map((value) => {
                // Disable logic
                let disabled = false;
                if (order.status === "cancelled") {
                  // If order is cancelled, no other status is allowed
                  disabled = true;
                } else if (order.status === "pending") {
                  // Only allow "shipped" or "cancelled" from pending
                  if (
                    value !== "shipped" &&
                    value !== "cancelled" &&
                    value !== "pending"
                  )
                    disabled = true;
                } else if (order.status === "shipped") {
                  // Can't go back to pending or cancel if shipped
                  if (value === "pending" || value === "cancelled")
                    disabled = true;
                } else if (order.status === "delivered") {
                  // Can't go back to shipped, pending, or cancel if delivered
                  if (
                    value === "pending" ||
                    value === "shipped" ||
                    value === "cancelled"
                  )
                    disabled = true;
                }
                if (
                  (order.status === "shipped" ||
                    order.status === "delivered") &&
                  value === "cancelled"
                ) {
                  disabled = true;
                }

                return (
                  <button
                    key={value}
                    onClick={() => !disabled && setStatus(value)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                      status === value
                        ? "bg-gold-500 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    } ${
                      disabled
                        ? "opacity-50 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                    disabled={disabled}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
            {status === "shipped" && (
              <>
                <div className="flex flex-col gap-3">
                  <label>Delivery Partner</label>
                  <select
                    value={deliveryPartner}
                    onChange={(e) => setDeliveryPartner(e.target.value)}
                    className="w-[300px] pl-5 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  >
                    <option value="">Select the partner</option>
                    <option value="Tcs">tcs</option>
                  </select>
                </div>
                <div className="flex flex-col gap-3">
                  <label>Tracking Id</label>
                  <input
                    type="text"
                    placeholder="Id"
                    value={
                      trackingId !== undefined && trackingId !== null
                        ? trackingId
                        : ""
                    }
                    onChange={(e) => setTrackingId(e.target.value)}
                    className="w-[300px] pl-5 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  />
                  <input
                    type="date"
                    value={
                      deliveryDate
                        ? new Date(deliveryDate).toISOString().split("T")[0]
                        : ""
                    }
                    onChange={(e) =>
                      setDeliveryDate(
                        e.target.value ? new Date(e.target.value) : null
                      )
                    }
                    className="w-[300px] pl-5 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
                  />
                </div>
              </>
            )}
            {status === "delivered" && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-3">
                  <label>Delivery Partner</label>
                  <div className="w-[300px] p-2 px-4 bg-gray-200 rounded-md">
                    <p>{order.deliveryPartner || "Not specified"}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <label>Tracking Id</label>
                  <div className="w-[300px] p-2 px-4 bg-gray-200 rounded-md">
                    <p>
                      {trackingId ? trackingId.toString() : "Not specified"}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <label>Delivered At</label>
                  <div className="w-[300px] p-2 px-4 bg-gray-200 rounded-md">
                    <p>
                      {deliveryDate
                        ? new Date(deliveryDate).toISOString().split("T")[0]
                        : ""}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="w-full justify-end flex mt-5">
              <button
                className={`bg-gold-500 text-white px-10 py-2 rounded-md text-lg cursor-pointer ${
                  order.status === "cancelled" ||
                  order.status === "delivered" ||
                  status === order.status ||
                  (status === "shipped" && (!trackingId || !deliveryPartner))
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                onClick={handleUpdateOrder}
                disabled={
                  order.status === "cancelled" ||
                  order.status === "delivered" ||
                  (status === "shipped" && (!trackingId || !deliveryPartner)) ||
                  status === order.status
                }
              >
                Update Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailView;
