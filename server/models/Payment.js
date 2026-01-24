import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "PKR",
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ["card", "jazzcash", "easypaisa", "bank_transfer"],
    },
    paymentProvider: {
      type: String,
      required: true,
      enum: ["stripe", "jazzcash_api", "easypaisa_api", "bank_transfer"],
    },
    transactionId: {
      type: String,
      required: true,
      unique: true,
    },
    externalTransactionId: {
      type: String, // Transaction ID from payment provider
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "processing", "completed", "failed", "cancelled", "refunded"],
      default: "pending",
    },
    paymentDetails: {
      // Card payment details
      cardLast4: String,
      cardBrand: String,
      cardExpMonth: Number,
      cardExpYear: Number,
      
      // Mobile wallet details
      mobileNumber: String,
      walletType: String,
      
      // Bank transfer details
      bankName: String,
      accountNumber: String,
      transactionReference: String,
    },
    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
    failureReason: {
      type: String,
    },
    refundAmount: {
      type: Number,
      default: 0,
    },
    refundedAt: {
      type: Date,
    },
    processedAt: {
      type: Date,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
paymentSchema.index({ order: 1 });
paymentSchema.index({ user: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ createdAt: -1 });

export default mongoose.model("Payment", paymentSchema);
