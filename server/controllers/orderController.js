import Order from "../models/Order.js";
import Joi from "joi";

const orderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        product: Joi.string().required(),
        Quentity: Joi.number().integer().min(1).required(),
        color: Joi.string().required(),
        size: Joi.string().valid("S", "M", "L", "XL", "XXL").required(),
        // price field removed, will fetch from Product model
      })
    )
    .min(1)
    .required(),
  shippingAddress: Joi.object({
    address: Joi.string().required(),
    city: Joi.string().required(),
    postalCode: Joi.string().required(),
    country: Joi.string().required(),
    phoneNumber: Joi.string().required().trim(),
    name: Joi.string().required(),
    nickName: Joi.string().optional(),
  }).required(),
  billingAddress: Joi.object({
    address: Joi.string().required(),
    city: Joi.string().required(),
    postalCode: Joi.string().required(),
    country: Joi.string().required(),
    name: Joi.string().required(),
    phoneNumber: Joi.string().required().trim(),
    nickName: Joi.string().optional(),
  }).optional(),
  paymentMethod: Joi.string().required(),
});

const createOrder = async (req, res) => {
  try {
    const { error, value } = orderSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });

    // Fetch product prices from DB
    const { default: Product } = await import("../models/Product.js");
    const itemsWithPrice = [];
    let subtotal = 0;
    let totalItems = 0;

    for (const item of value.items) {
      const product = await Product.findById(item.product).select("price discount stock");
      if (!product) {
        return res.status(400).json({ error: `Product not found: ${item.product}` });
      }
      const qty = item.Quentity || 1;
      const price = product.price;
      const discount = product.discount || 0;
      const discountedPrice = discount > 0 ? price * (1 - discount / 100) : price;

      // --- STOCK CHECK ---
      // Find the stock for the requested color
      const colorStock = product.stock.find(s => s.color === item.color);
      if (!colorStock) {
        return res.status(400).json({ error: `Color ${item.color} not available for this product.` });
      }
      // Check if the size exists and has enough quantity
      const availableQty = colorStock.sizes[item.size];
      if (typeof availableQty !== "number" || availableQty < qty) {
        return res.status(400).json({ error: `Not enough stock for ${item.color} size ${item.size}. Available: ${availableQty || 0}` });
      }
      // --- END STOCK CHECK ---

      subtotal += discountedPrice * qty;
      totalItems += qty;
      itemsWithPrice.push({
        ...item,
        price,
        discount,
        discountedPrice,
      });
    }

    // Set shippingFees manually
    const shippingFees = 200;

    // Apply discount if provided
    // Calculate total discount from products, not from frontend
    const discount = itemsWithPrice.reduce((acc, item) => {
      const qty = item.Quentity || 1;
      return acc + ((item.price - item.discountedPrice) * qty);
    }, 0);

    // Calculate totalPrice
    const totalPrice = subtotal + shippingFees - (value.discount || 0);

    // Generate a numeric orderId (e.g., 6-digit, increment or random)
    const numericOrderId = Math.floor(100000 + Math.random() * 900000);

    const order = new Order({
      user: req.user.id,
      items: itemsWithPrice,
      shippingAddress: value.shippingAddress,
      billingAddress: value.billingAddress || value.shippingAddress,
      paymentMethod: value.paymentMethod,
      shippingPrice: shippingFees,
      totalPrice: totalPrice,
      status: "pending",
      deliveredAt: null,
      isPaid: false,
      isdelivered: false,
      paidAt: null,
      totalItems: totalItems,
      orderId: numericOrderId,
      discount: discount,
    });

    for (const item of itemsWithPrice) {
      const qty = item.Quentity || 1;
      if (item.product && item.color && item.size) {
        // Decrement stock for specific color/size
        await Product.findOneAndUpdate(
          { _id: item.product, "stock.color": item.color },
          {
            $inc: {
              [`stock.$.sizes.${item.size}`]: -qty,
              sold: qty,
            },
          }
        );
      } else {
        // Fallback: decrement general stock and increment sold
        await Product.findByIdAndUpdate(
          item.product,
          { $inc: { stock: -qty, sold: qty } }
        );
      }
    }

    await order.save();
    res.status(201).json({
      status: "success",
      orderId: order.orderId,
      message: "Order created successfully.",
    });
  } catch (err) {
    console.error("Order creation error:", err);
    res.status(500).json({ error: "Server error." });
  }
};

// Infinite scrolling logic for getting the latest orders with pagination
const getAllOrders = async (req, res) => {
  try {
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
    const skip = Math.max(0, parseInt(req.query.skip, 10) || 0);
    const status = req.query.status || "all";
    const search = req.query.search ? req.query.search.trim() : "";

    let filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (search) {
      // Search by orderId (number), or shipping/billing name, or address (case-insensitive)
      const searchRegex = new RegExp(search, "i");
      const searchNum = Number(search);
      filter.$or = [
        ...(isNaN(searchNum)
          ? []
          : [{ orderId: searchNum }]),
        { "shippingAddress.name": { $regex: searchRegex } },
        { "billingAddress.name": { $regex: searchRegex } },
      ];
    }

    // Get total count for frontend to know if more pages exist
    // Get total orders for this month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    const totalOrders = await Order.countDocuments({
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
      ...filter,
    });

    // Get total orders for last month
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const lastMonthOrders = await Order.countDocuments({
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
      ...filter,
    });

    // Calculate percentage difference from last month
    let percentDiff = 0;
    if (lastMonthOrders > 0) {
      percentDiff = ((totalOrders - lastMonthOrders) / lastMonthOrders) * 100;
    }

    const orders = await Order.find(filter)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .populate({
        path: "items.product",
        select: "name price images category",
      })
      .populate("user", "id name email");

    res.status(200).json({
      orders,
      totalOrders,
      percentDiff,
      status: "success",
    });
  } catch (err) {
    console.error("Get all orders error:", err);
    res.status(500).json({ error: "Server error.", status: "error" });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .select("-paymentDetails")
      .populate({
        path: "items.product",
        select: "name price images",
      })
      .lean();
    if (!order) return res.status(404).json({ error: "Order not found" });
    if (order.user.toString() !== req.user.id && !req.user.isAdmin)
      return res.status(403).json({ error: "Forbidden" });
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: "Invalid order ID." });
  }
};

const updateOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });


    const { status } = req.body;
    if (status === "cancell") {
      if (order.user.toString() !== req.user.id && !req.user.isAdmin)
        return res.status(403).json({ error: "Forbidden" });
      if (order.status === "cancelled")
        return res.status(400).json({ error: "Order already cancelled" });
      if (order.status === "delivered")
        return res
          .status(400)
          .json({ error: "Delivered orders cannot be cancelled" });

      order.status = "cancelled";
      order.cancelledAt = new Date();
      order.isCancelled = true;

      // Restore product stock
      const { default: Product } = await import("../models/Product.js");
      for (const item of order.items) {
        const qty = item.Quentity || 1;
        if (item.product) {
          await Product.findByIdAndUpdate(
            item.product,
            { $inc: { stock: Number(qty) } },
            { new: true }
          );
        }
      }

      const updatedOrder = await order.save();
      return res.json({
        ...updatedOrder.toObject(),
        paymentDetails: undefined,
      });
    }

    if (!req.user.isAdmin)
      return res
        .status(403)
        .json({ error: "Only admin can update order status" });

    const { trackingNumber, deliveryPartner, deliveredAt } = req.body;

    if (typeof status !== "undefined") order.status = status;
    if (status === "delivered") {
      order.isPaid = true;
      order.paidAt = new Date();
      order.isDelivered = true;
    }
    if (status === "shipped") {
      if (trackingNumber) order.trackingNumber = trackingNumber;
      if (deliveryPartner) order.deliveryPartner = deliveryPartner;
      if (deliveredAt) {
        order.deliveredAt = deliveredAt;
      } else {
        order.deliveredAt = new Date();
      }
    }

    await order.save();
    res.json({ status: "success" });
  } catch (err) {
    console.error("Update order error:", err);
    res.status(400).json({ error: "Invalid update data.", status: "error" });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const user = req.user.id;
    const orders = await Order.find({ user })
      .sort({ createdAt: -1 })
      .populate({
        path: "items.product",
        select: "name price images",
      })
      .lean();

    res.status(200).json(orders);
  } catch (err) {
    console.error("Get user orders error:", err);
    res.status(500).json({ error: "Server error." });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { id, isAdmin } = req.user;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: "Order not found" });

    if (!isAdmin) {
      // Only allow user to cancel (not delete) if status is pending
      if (order.user.toString() !== id)
        return res.status(403).json({ error: "Forbidden" });
      if (order.status !== "pending")
        return res
          .status(400)
          .json({ error: "Only pending orders can be cancelled by user" });

      order.status = "cancelled";
      order.cancelledAt = new Date();
      order.isCancelled = true;
      await order.save();
      return res.json({
        message: "Order cancelled successfully",
        status: "success",
      });
    }

    // Admin can delete any order
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: "Order deleted successfully", status: "success" });
  } catch (err) {
    res.status(400).json({ error: "Invalid order ID." });
  }
};

const orderController = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrder,
  getUserOrders,
  cancelOrder,
};

export default orderController;
