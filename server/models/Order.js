
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        color: {
          type: String,
          required: true,
          trim: true,
        },
        size: {
          type: String,
          required: true,
          default: "S",
        },
        Quentity: {
          type: Number,
          required: true,
          default: 1,
        },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        discount: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },
        discountedPrice: {
          type: Number,
          min: 0,
          default: 0,
        },
        isRated: { type: Boolean, default: false }
      },
    ],
    shippingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: false },
      country: { type: String, required: true },
      phoneNumber: {
        type: String,
        required: true,
        trim: true,
      },
      name: { type: String, required: true },
      nickName: {
        type: String,
        required: false,
      },
    },
    billingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      postalCode: { type: String, required: false },
      country: { type: String, required: true },
      name: { type: String, required: true },
      nickName: {
        type: String,
        required: false,
      },
      phoneNumber: {
        type: String,
        required: true,
        trim: true,
      },
    },
    paymentMethod: {
      type: String,
      required: true,
      default: "Cash on Delivery",
    },
    shippingPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    trackingNumber: {
      type: String,
      required: false,
    },
    deliveryPartner: {
      type: String,
      required: false,
      default: "Not Assigned",
    },
    totalItems: {
      type: Number,
      required: true,
      default: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      default: 0.0,
    },
    isPaid: {
      type: Boolean,
      required: true,
      default: false,
    },
    paidAt: {
      type: Date,
    },
    isDelivered: {
      type: Boolean,
      required: true,
      default: false,
    },
    deliveredAt: {
      type: Date,
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    cancelledAt: {
      type: Date,
      required: false,
      default: null,
    },
    isCancelled: {
      type: Boolean,
      required: true,
      default: false,
    },
    orderId: {
      type: Number,
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
