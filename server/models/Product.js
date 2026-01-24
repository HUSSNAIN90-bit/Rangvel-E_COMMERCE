import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: function (arr) {
          return Array.isArray(arr) && arr.length > 0;
        },
        message: "At least one image is required",
      },
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "bridal",
        "dupatta",
        "formal",
        "casual",
        "festive",
        "suit",
        "kurta",
        "shirt",
        "embroidered",
        "2 piece suit",
        "3 piece suit",
        "4 piece suit",
        "other",
      ],
    },
    colors: {
      type: [String],
      required: true,
    },
    brand: {
      type: String,
      required: true,
      enum: [
        "limelight",
        "khaadi",
        "sana Safinaz",
        "gul Ahmed",
        "alkaram",
        "rangvel",
        "edenrobe",
        "junaid Jamshed",
        "other"
        
      ],
    },
    fabricDetails: {
      material: { type: String, required: true },
      origin: { type: String, required: true },
    },
    stock: [
      {
        color: {
          type: String,
          required: true,
        },
        sizes: {
          S: { type: Number, required: true },
          M: { type: Number, required: true },
          L: { type: Number, required: true },
          XL: { type: Number, required: true },
        },
      },
    ],
    weatherType: {
      type: String,
      required: true,
      enum: ["summer", "winter", "rainy", "all"],
    },
    discount: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    discountedPrice: {
      type: Number,
      default: function () {
        return this.price - (this.price * this.discount) / 100;
      },
    },
    sold: {
      type: Number,
      default: 0,
    },
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        rating: { type: Number, min: 1, max: 5, required: true },
        comment: { type: String }
      }
    ],
    averageRating: {
      type: Number,
      default: 0
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
