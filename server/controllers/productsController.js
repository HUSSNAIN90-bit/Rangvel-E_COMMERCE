import mongoose from "mongoose";
import Product from "../models/Product.js";
import Order from "../models/Order.js"; // Needed to check if user bought the product
import { validationResult } from "express-validator";
import sanitize from "mongo-sanitize";
import asyncHandler from "../middlewares/asyncHandler.js";

const createProduct = [
  asyncHandler(async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Calculate the discounted price and save it on the model
    const originalPrice = Number(sanitize(req.body.price));
    const discount = req.body.discount !== undefined ? Number(sanitize(req.body.discount)) : 0;
    let discountedPrice = originalPrice;

    if (!isNaN(originalPrice) && !isNaN(discount) && discount > 0 && discount < 100) {
      discountedPrice = originalPrice - (originalPrice * discount / 100);
    }

    const sanitizedBody = {
      name: sanitize(req.body.name),
      price: originalPrice,
      discountedPrice: discountedPrice,
      description: sanitize(req.body.description),
      category: sanitize(req.body.category),
      brand: sanitize(req.body.brand),
      stock: Array.isArray(req.body.stock)
        ? req.body.stock.map((item) => ({
            color: sanitize(item.color),
            sizes: {
              S: Number(item.sizes?.S),
              M: Number(item.sizes?.M),
              L: Number(item.sizes?.L),
              XL: Number(item.sizes?.XL),
            },
          }))
        : [],
      weatherType: sanitize(req.body.weatherType),
      colors: req.body.colors,
      images: req.files.map((file) => "/uploads/products/" + file.filename),
      discount: discount,
      createdBy: req.user ? req.user.id : null,
      fabricDetails: {
        material: sanitize(req.body.fabricDetails?.material || req.body.material),
        origin: sanitize(req.body.fabricDetails?.origin || req.body.origin),
      },
    };

    const product = new Product({
      ...sanitizedBody,
      createdBy: req.user.id,
    });
    await product.save();

    res.status(201).json({ product, status: "success" });
  }),
];

const getProducts = asyncHandler(async (req, res) => {
  try {
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
    const skip = Math.max(0, parseInt(req.query.skip, 10) || 0);
    const category = req.query.category || "all";
    const search = req.query.search ? req.query.search.trim() : "";
    const tag = req.query.tag ? req.query.tag.trim() : "";

    // Price range filter
    let minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
    let maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

    let filter = {};

    if (category && category !== "all") {
      filter.category = category;
    }

    if (search) {
      const searchRegex = new RegExp(search, "i");
      filter.$or = [
        { name: { $regex: searchRegex } },
        { brand: { $regex: searchRegex } },
        { category: { $regex: searchRegex } },
        { colors: { $regex: searchRegex } },
      ];
    }

    if (tag) {
      // Special filtering for specific tags
      if (tag === "sale") {
        // Filter products with discount > 0
        filter.discount = { $gt: 0 };
      } else if (tag === "new-arrivals" || tag === "new") {
        // Filter products created in the last 30 days OR products with new-arrivals tag
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        // If search filter exists, we need to combine with $and
        if (filter.$or) {
          const searchOr = filter.$or;
          delete filter.$or;
          filter.$and = [
            { $or: searchOr },
            {
              $or: [
                { createdAt: { $gte: thirtyDaysAgo } },
                { tags: { $in: [tag === "new" ? "new-arrivals" : tag] } }
              ]
            }
          ];
        } else {
          filter.$or = [
            { createdAt: { $gte: thirtyDaysAgo } },
            { tags: { $in: [tag === "new" ? "new-arrivals" : tag] } }
          ];
        }
      } else {
        // For other tags, filter by tags field
        filter.tags = { $in: [tag] };
      }
    }

    if (minPrice !== null || maxPrice !== null) {
      filter.price = {};
      if (minPrice !== null) filter.price.$gte = minPrice;
      if (maxPrice !== null) filter.price.$lte = maxPrice;
    }

    // Sorting - respect user's sort preference, with smart defaults for tags
    const sortParam = (req.query.sort || "featured").toString();
    let sortObj;

    // Determine default sort based on tag (only used when sort is "featured")
    let defaultSortForTag = null;
    if (tag === "new-arrivals" || tag === "new") {
      defaultSortForTag = { createdAt: -1 };
    } else if (tag === "sale") {
      defaultSortForTag = { discount: -1, createdAt: -1 };
    }

    // Use user's sort preference if specified, otherwise use tag-specific default, otherwise use regular sort
    switch (sortParam) {
      case "newest":
        sortObj = { createdAt: -1 };
        break;
      case "price-low":
        sortObj = { discountedPrice: 1 };
        break;
      case "price-high":
        sortObj = { discountedPrice: -1 };
        break;
      case "rating":
        sortObj = { averageRating: -1 };
        break;
      case "popular":
        sortObj = { sold: -1 };
        break;
      case "name-az":
        sortObj = { name: 1 };
        break;
      case "name-za":
        sortObj = { name: -1 };
        break;
      case "featured":
      default:
        // If featured and we have a tag default, use it, otherwise use featured sort
        sortObj = defaultSortForTag || { discount: -1, sold: -1, createdAt: -1 };
        break;
    }

    // Get products with filter, sort, skip, limit
    const products = await Product.find(filter)
      .skip(skip)
      .limit(limit)
      .sort(sortObj)
      .select("-__v");

    // Get category-wise stock and size breakdown
    // 1. Get all categories in the filtered products
    const categories = await Product.distinct("category", filter);

    // 2. For each category, get total stock and size breakdown
    const categoryDetails = {};
    for (const cat of categories) {
      // Get all products in this category (with current filter)
      const catProducts = await Product.find({ ...filter, category: cat }).select("stock");
      let totalStock = 0;
      let sizeStock = { S: 0, M: 0, L: 0, XL: 0 };

      for (const prod of catProducts) {
        if (Array.isArray(prod.stock)) {
          for (const stockItem of prod.stock) {
            // Sum up sizes
            if (stockItem.sizes) {
              sizeStock.S += Number(stockItem.sizes.S) || 0;
              sizeStock.M += Number(stockItem.sizes.M) || 0;
              sizeStock.L += Number(stockItem.sizes.L) || 0;
              sizeStock.XL += Number(stockItem.sizes.XL) || 0;
              totalStock +=
                (Number(stockItem.sizes.S) || 0) +
                (Number(stockItem.sizes.M) || 0) +
                (Number(stockItem.sizes.L) || 0) +
                (Number(stockItem.sizes.XL) || 0);
            }
          }
        }
      }
      categoryDetails[cat] = {
        totalStock,
        sizeStock
      };
    }

    res.status(200).json({
      products,
      status: "success",
      categoryDetails,
      priceRange: {
        min: minPrice,
        max: maxPrice
      }
    });
  } catch (error) {
    res.status(500).json({ status: "error", message: error.message });
  }
});
const getAllProducts = asyncHandler(async (req, res) => {
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);
  const skip = Math.max(0, parseInt(req.query.skip, 10) || 0);
  const category = req.query.category || "all";
  const search = req.query.search ? req.query.search.trim() : "";

  let filter = {};

  if (category && category !== "all") {
    filter.category = category;
  }

  if (search) {
    const searchRegex = new RegExp(search, "i");
    filter.$or = [
      { name: { $regex: searchRegex } },
      { brand: { $regex: searchRegex } },
      { category: { $regex: searchRegex } },
      { colors: { $regex: searchRegex } },
    ];
  }

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  const totalProducts = await Product.countDocuments({
    createdAt: { $gte: startOfMonth, $lte: endOfMonth },
    ...filter,
  });

  // Get total products for last month
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

  const lastMonthProducts = await Product.countDocuments({
    createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth },
    ...filter,
  });

  // Calculate percentage difference from last month
  let percentDiff = 0;
  if (lastMonthProducts > 0) {
    percentDiff = ((totalProducts - lastMonthProducts) / lastMonthProducts) * 100;
  }

  let sortObj = { createdAt: -1 };

  if (req.user && req.user.isAdmin === false) {
    sortObj = {
      discount: -1, // discounted products first
      sold: -1,     // most selling
      createdAt: -1 // latest
    };
  }

  const products = await Product.find(filter)
    .skip(skip)
    .limit(limit)
    .sort(sortObj)
    .select("-__v");

  res.status(200).json({
    products,
    totalProducts,
    percentDiff,
    category,
    status: "success",
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const productId = req.params.id;
  const userId = req.user && req.user.id;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400).json({ message: "Invalid product ID" });
    return;
  }

  const product = await Product.findById(productId).select("-__v");

  if (!product) {
    res.status(404).json({ message: "Product not found" });
    return;
  }

  let inStock = false;
  let stockCount = 0;
  if (Array.isArray(product.stock)) {
    for (const s of product.stock) {
      for (const size of Object.values(s.sizes || {})) {
        stockCount += size;
        if (size > 0) inStock = true;
      }
    }
  }

  let cartCombos = [];
  if (userId) {
    const Cart = mongoose.model("Cart");
    const cart = await Cart.findOne({ userId: userId });
    if (cart && Array.isArray(cart.items)) {
      cartCombos = cart.items
        .filter(item => item.productId && item.productId.toString() === productId.toString())
        .map(item => ({
          color: item.color || null,
          size: item.size || null,
          quantity: item.quantity || 1,
          itemId: item._id ? item._id.toString() : null,
        }));
    }
  }

  res.json({
    product: {
      ...product.toObject(),
      inStock,
      stockCount,
    },
    status: "success",
    cartCombos
  });
});

const getProductsByCategory = asyncHandler(async (req, res) => {
  const { category } = req.query;

  if (!category || typeof category !== "string") {
    return res.status(400).json({ message: "Invalid category" });
  }

  const products = await Product.find({ category }).select("-__v");

  if (products.length === 0) {
    return res
      .status(404)
      .json({ message: "No products found in this category" });
  }
  res.status(200).json({ message: "", status: "success", products: products });
});

const updateProduct = asyncHandler(async (req, res) => {
  const productId = req.params.id;

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  // Build updates object with sanitization
  const updates = {};
  if (req.body.name !== undefined) updates.name = sanitize(req.body.name);
  if (req.body.price !== undefined)
    updates.price = Number(sanitize(req.body.price));
  if (req.body.description !== undefined)
    updates.description = sanitize(req.body.description);
  if (req.body.category !== undefined)
    updates.category = sanitize(req.body.category);
  if (req.body.brand !== undefined) updates.brand = sanitize(req.body.brand);
  if (req.body.colors !== undefined)
    updates.colors = Array.isArray(req.body.colors)
      ? req.body.colors.map((c) => sanitize(c))
      : [];
  if (req.body.stock !== undefined && Array.isArray(req.body.stock)) {
    updates.stock = req.body.stock.map((item) => ({
      color: sanitize(item.color),
      sizes: {
        S: Number(item.sizes?.S),
        M: Number(item.sizes?.M),
        L: Number(item.sizes?.L),
        XL: Number(item.sizes?.XL),
      },
    }));
  }

  // --- Images logic ---
  if (req.files && Array.isArray(req.files) && req.files.length > 0) {
    // If new files uploaded, append to existing images if provided in body
    let existingImages = [];
    if (req.body.images && Array.isArray(req.body.images)) {
      existingImages = req.body.images.map((img) => sanitize(img));
    }
    const newImages = req.files.map(
      (file) => "/uploads/products/" + file.filename
    );
    updates.images = [...existingImages, ...newImages];
  } else if (req.body.images !== undefined) {
    // If only images array sent (no new files)
    updates.images = Array.isArray(req.body.images)
      ? req.body.images.map((img) => sanitize(img))
      : [];
  }
  // If neither, do not update images field (keep existing)

  // --- Discount update system at the end ---
  if (req.body.discount !== undefined) {
    updates.discount = Number(sanitize(req.body.discount));
    // Optionally update discountedPrice if price is also provided or fetch current price
    let priceToUse = updates.price;
    if (priceToUse === undefined) {
      // If price not being updated, fetch current price from DB
      const currentProduct = await Product.findById(productId).select("price");
      if (currentProduct) {
        priceToUse = currentProduct.price;
      }
    }
    if (priceToUse !== undefined) {
      updates.discountedPrice = priceToUse - (priceToUse * updates.discount) / 100;
    }
  }

  if (req.body.fabricDetails !== undefined || req.body.material !== undefined || req.body.origin !== undefined) {
    updates.fabricDetails = {
      material: sanitize(req.body.fabricDetails?.material || req.body.material),
      origin: sanitize(req.body.fabricDetails?.origin || req.body.origin),
    };
  }

  const product = await Product.findByIdAndUpdate(
    productId,
    { $set: updates },
    { new: true, runValidators: true }
  ).select("-__v");

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json({ status: "success", product });
});

const searchedProducts = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q || typeof q !== "string") {
    return res.status(400).json({ message: "Search q is required" });
  }

  // Search by category (exact match) or by name/description (partial, case-insensitive)
  const products = await Product.find({
    $or: [
      { category: q },
      { name: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
    ],
  })
    .select("-__v")
    .sort({ createdAt: -1 }); // Sort by newest first

  res.status(200).json({ status: "success", products });
});

const rateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params; // product id
  const { rating, comment } = req.body;
  const userId = req.user.id;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  // Check if user has purchased this product
  const hasOrdered = await Order.findOne({
    user: userId,
    "items.product": id
  });
  if (!hasOrdered) {
    return res.status(403).json({ message: "You can only rate products you have purchased." });
  }

  const product = await Product.findById(id);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  // Check if user already rated
  const alreadyRated = product.ratings.find(r => r.user.toString() === userId);
  if (alreadyRated) {
    // Update existing rating
    alreadyRated.rating = rating;
    alreadyRated.comment = comment;
  } else {
    // Add new rating
    product.ratings.push({ user: userId, rating, comment });
  }

  // Recalculate average rating
  product.averageRating =
    product.ratings.reduce((acc, r) => acc + r.rating, 0) / product.ratings.length;

  await product.save();

  res.status(200).json({ status: "success", averageRating: product.averageRating, ratings: product.ratings });
});

const deleteProduct = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }
  await Product.findByIdAndDelete(id);
  res.status(200).json({ status: "success" });
};
const productsController = {
  createProduct,
  updateProduct,
  getAllProducts,
  getProductById,
  getProductsByCategory,
  searchedProducts,
  getProducts,
  deleteProduct,
  rateProduct,
};

export default productsController;
