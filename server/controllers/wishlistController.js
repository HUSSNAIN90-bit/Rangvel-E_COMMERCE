import User from "../models/User.js";
import mongoose from "mongoose";

const getUserId = (req) => (req.user && req.user.id ? req.user.id : req.user);

const getWishlist = async (req, res) => {
  try {
    const userId = getUserId(req);
    const user = await User.findById(userId)
      .select("wishlist")
      .populate({
        path: "wishlist",
        select: "name price images discount stock",
      })
      .lean();
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }
    const items = (user.wishlist || []).filter(Boolean);
    res.status(200).json({ status: "success", wishlist: items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const addToWishlist = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { productId } = req.body;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res
        .status(400)
        .json({ message: "Valid productId is required", status: "error" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }
    user.wishlist = user.wishlist || [];
    if (user.wishlist.some((id) => id.toString() === productId)) {
      return res
        .status(200)
        .json({ status: "success", message: "Already in wishlist", wishlist: user.wishlist });
    }
    user.wishlist.push(productId);
    await user.save();
    res.status(201).json({
      status: "success",
      message: "Added to wishlist",
      wishlist: user.wishlist.map((id) => id.toString()),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { productId } = req.params;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res
        .status(400)
        .json({ message: "Valid productId is required", status: "error" });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }
    user.wishlist = (user.wishlist || []).filter(
      (id) => id.toString() !== productId
    );
    await user.save();
    res.status(200).json({ status: "success", message: "Removed from wishlist" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

const clearWishlist = async (req, res) => {
  try {
    const userId = getUserId(req);
    await User.findByIdAndUpdate(userId, { wishlist: [] });
    res.status(200).json({ status: "success", message: "Wishlist cleared" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong.", status: "error" });
  }
};

export default {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};
