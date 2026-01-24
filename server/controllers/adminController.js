import Admin from "../models/Admin.js";
import { validationResult } from "express-validator";
import Order from "../models/Order.js";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import sanitize from "mongo-sanitize";
import Product from "../models/Product.js";

const registerAdmin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) { 
      return res.status(400).json({ errors: errors.array() });
    }

    const username = sanitize(req.body.username);
    const password = sanitize(req.body.password);

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username.length < 3 ||
      username.length > 50 ||
      password.length < 8
    ) {
      return res.status(400).json({ message: "Invalid input data" });
    }

    const existingAdmin = await Admin.findOne({ username });
    if (existingAdmin) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = new Admin({ username, password: hashedPassword });
    await admin.save();

    res.status(201).json({ message: "Admin registered successfully" });
  } catch (error) {
    console.error("Error registering admin:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const loginAdmin = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    console.log(req.body);

    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    });

    res
      .status(200)
      .json({ message: "Login successful", username: admin.username });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password");
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }
    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const verifyToken = (req, res) => {
  try {
    const { isAdmin } = req.user;

    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.status(200).json({ message: "Token is valid", isAdmin });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const getDashboard = async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59
    );

    // Previous month for comparison
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfPrevMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      0,
      23,
      59,
      59
    );

    // Current month data
    const currentMonthOrders = await Order.find({
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
    });

    const currentMonthRevenue = currentMonthOrders.reduce(
      (acc, order) => acc + order.totalPrice,
      0
    );

    const currentMonthProductsSold = currentMonthOrders.reduce((acc, order) => {
      return acc + order.items.reduce((iacc, item) => iacc + item.Quentity, 0);
    }, 0);

    const currentMonthOrdersCount = currentMonthOrders.length;

    const currentMonthCustomers = await User.countDocuments({
      createdAt: { $gte: startOfMonth, $lte: endOfMonth },
    });

    // Previous month data for comparison
    const prevMonthOrders = await Order.find({
      createdAt: { $gte: startOfPrevMonth, $lte: endOfPrevMonth },
    });

    const prevMonthRevenue = prevMonthOrders.reduce(
      (acc, order) => acc + order.totalPrice,
      0
    );

    const prevMonthProductsSold = prevMonthOrders.reduce((acc, order) => {
      return acc + order.items.reduce((iacc, item) => iacc + item.Quentity, 0);
    }, 0);

    const prevMonthOrdersCount = prevMonthOrders.length;

    const prevMonthCustomers = await User.countDocuments({
      createdAt: { $gte: startOfPrevMonth, $lte: endOfPrevMonth },
    });

    // Calculate percentage changes
    const revenueChange = prevMonthRevenue > 0 
      ? ((currentMonthRevenue - prevMonthRevenue) / prevMonthRevenue * 100).toFixed(1)
      : "0.0";
    
    const ordersChange = prevMonthOrdersCount > 0
      ? ((currentMonthOrdersCount - prevMonthOrdersCount) / prevMonthOrdersCount * 100).toFixed(1)
      : "0.0";
    
    const productsSoldChange = prevMonthProductsSold > 0
      ? ((currentMonthProductsSold - prevMonthProductsSold) / prevMonthProductsSold * 100).toFixed(1)
      : "0.0";
    
    const customersChange = prevMonthCustomers > 0
      ? ((currentMonthCustomers - prevMonthCustomers) / prevMonthCustomers * 100).toFixed(1)
      : "0.0";

    // Total products count
    const totalProducts = await Product.countDocuments();

    // Total customers count
    const totalCustomers = await User.countDocuments();

    const stats = [
      {
        name: "Total Revenue",
        value: `₨${currentMonthRevenue.toLocaleString()}`,
        change: `${revenueChange > 0 ? '+' : ''}${revenueChange}%`,
        changeType: revenueChange >= 0 ? "increase" : "decrease",
        icon: "DollarSign",
      },
      {
        name: "Total Orders",
        value: currentMonthOrdersCount.toString(),
        change: `${ordersChange > 0 ? '+' : ''}${ordersChange}%`,
        changeType: ordersChange >= 0 ? "increase" : "decrease",
        icon: "ShoppingCart",
      },
      {
        name: "Total Products",
        value: totalProducts.toString(),
        change: `${productsSoldChange > 0 ? '+' : ''}${productsSoldChange}%`,
        changeType: productsSoldChange >= 0 ? "increase" : "decrease",
        icon: "Package",
      },
      {
        name: "Total Customers",
        value: totalCustomers.toString(),
        change: `${customersChange > 0 ? '+' : ''}${customersChange}%`,
        changeType: customersChange >= 0 ? "increase" : "decrease",
        icon: "Users",
      },
    ];

    res.json({ stats });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error fetching dashboard stats", error: err.message });
  }
};

const logoutAdmin = (req, res) => {
  res.clearCookie("admin_token");
  res.status(200).json({ message: "Logout successful" });
};
const adminController = {
  registerAdmin,
  loginAdmin,
  getDashboard,
  verifyToken,
  getProfile,
  logoutAdmin,
};

export default adminController;
