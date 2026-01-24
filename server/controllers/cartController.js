import Cart from "../models/Cart.js";
import mongoose from "mongoose";
import Product from "../models/Product.js";

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

const getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id }).populate(
      "items.productId"
    );
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const addToCart = async (req, res) => {
  let { productId, quantity, size, color } = req.body;
  if (!isValidObjectId(productId))
    return res.status(400).json({ message: "Invalid productId" });
  quantity = parseInt(quantity, 10);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100)
    return res
      .status(400)
      .json({ message: "Quantity must be between 1 and 100" });

  try {
    // Get product stock
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let cart = await Cart.findOne({ userId: req.user.id });
    let isNewCart = false;
    if (!cart) {
      cart = new Cart({ userId: req.user.id, items: [] });
      isNewCart = true;
    }
    // Find item by productId, size, and color
    const itemIndex = cart.items.findIndex(
      (item) =>
        item.productId.toString() === productId &&
        item.size === size &&
        (item.color || "") === (color || "")
    );
    let newQuantity = quantity;
    if (itemIndex > -1) {
      newQuantity = cart.items[itemIndex].quantity + quantity;
    }
    // For stock, need to check correct stock for size/color if applicable
    // For now, fallback to product.stock as before
    if (newQuantity > product.stock) {
      return res
        .status(400)
        .json({ message: `Only ${product.stock} items in stock` });
    }
    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = Math.min(newQuantity, 100);
    } else {
      cart.items.push({ productId, quantity, size, color });
    }
    await cart.save();

    // --- Add cart id to user's carts array if not already present ---
    if (isNewCart) {
      // Only require here to avoid circular import at top
      const User = (await import("../models/User.js")).default;
      await User.findByIdAndUpdate(
        req.user.id,
        { $addToSet: { carts: cart._id } },
        { new: true }
      );
    }

    res.json({
      status: "success",
      message: "Item added to cart successfully",
      itemId:
        cart.items[itemIndex]?._id || cart.items[cart.items.length - 1]._id,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const removeFromCart = async (req, res) => {
  const { itemId } = req.params;
  if (!isValidObjectId(itemId))
    return res.status(400).json({ message: "Invalid productId" });

  try {
    const cart = await Cart.findOne({ userId: req.user.id }).populate(
      "items.productId"
    );
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    // Use toString() for comparison since _id is an ObjectId
    cart.items = cart.items.filter((item) => item._id.toString() !== itemId);
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const updateCartItem = async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;
  if (!isValidObjectId(itemId))
    return res.status(400).json({ message: "Invalid itemId" });
  const qty = parseInt(quantity, 10);
  if (!Number.isInteger(qty) || qty < 1 || qty > 100)
    return res
      .status(400)
      .json({ message: "Quantity must be between 1 and 100" });

  try {
    const cart = await Cart.findOne({ userId: req.user.id }).populate(
      "items.productId"
    );
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    const item = cart.items.find((item) => item._id.toString() === itemId);
    if (!item)
      return res.status(404).json({ message: "Item not found in cart" });
    // Check product stock
    const product = await Product.findById(item.productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (qty > product.stock) {
      return res
        .status(400)
        .json({ message: `Only ${product.stock} items in stock` });
    }

    item.quantity = qty;
    await cart.save();
    res.json(cart);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });
    cart.items = [];
    await cart.save();
    res.json({ status: "success", message: "Cart cleared successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
const findCartById = async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid cart id", status: "fail" });
  }
  try {
    const cart = await Cart.findById(id).populate("items.productId");
    if (!cart) {
      return res
        .status(404)
        .json({ message: "Cart not found", status: "fail" });
    }
    res.json({ status: "success", cart });
  } catch (err) {
    res.status(500).json({ message: "Server error", status: "fail" });
  }
};

const cartController = {
  addToCart,
  updateCartItem,
  clearCart,
  removeFromCart,
  getCart,
  findCartById,
};

export default cartController;
