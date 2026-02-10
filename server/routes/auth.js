// import dotenv from "dotenv"
// dotenv.config();
import express from "express";
import AuthController from "../controllers/authController.js";
import addressController from "../controllers/addressController.js";
import wishlistController from "../controllers/wishlistController.js";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import adminController from "../controllers/adminController.js";
import generateToken from "../utils/generateToken.js";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import sanitizeBody from "../middlewares/sanitizeBody.js";
import {
  adminAuthenticator,
  userAuthenticator,
} from "../middlewares/authenticate.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for avatar uploads
const avatarStorage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    const uploadPath = path.join(__dirname, "..", "uploads", "avatars");
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (_req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const avatarUpload = multer({
  storage: avatarStorage,
  fileFilter: (_req, file, cb) => {
    // Strict image type validation
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error("Only JPEG, PNG, GIF, and WebP image files are allowed!"), false);
    }
    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    if (!allowedExts.includes(ext)) {
      return cb(new Error("Invalid file extension. Only .jpg, .jpeg, .png, .gif, .webp are allowed!"), false);
    }
    cb(null, true);
  },
  limits: { 
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1 // Only one file
  },
});

const router = express.Router();

// Rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: "Too many authentication attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful requests
});

const strictAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 3 requests per windowMs for sensitive operations
  message: "Too many attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Password complexity validation
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;

const validateSignUp = [
  body("email").isEmail().normalizeEmail().withMessage("Invalid email address"),
  body("name").trim().isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .matches(passwordRegex)
    .withMessage("Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"),
  sanitizeBody,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

const validateLogin = [
  body("email").isEmail().normalizeEmail().withMessage("Invalid email address"),
  body("password").notEmpty().withMessage("Password is required"),
  sanitizeBody,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

const validateChangePassword = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 8 })
    .withMessage("New password must be at least 8 characters long")
    .matches(passwordRegex)
    .withMessage("New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"),
  sanitizeBody,
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

router.post(
  "/admin/register",
  [
    body("username").isString().trim().isLength({ min: 3, max: 50 }),
    body("password").isString().isLength({ min: 8 }),
  ],
  adminController.registerAdmin
);

router.post(
  "/admin/login",
  [
    body("username").isString().trim().isLength({ min: 3, max: 50 }),
    body("password").isString().isLength({ min: 8 }),
  ],
  adminController.loginAdmin
);
router.post("/admin/verify-token", adminAuthenticator, adminController.verifyToken);
router.get("/admin/profile", adminAuthenticator, adminController.getProfile);
router.get("/admin/dashboard", adminAuthenticator, adminController.getDashboard);
// Adminlogout 
router.post("/admin/logout", adminAuthenticator, adminController.logoutAdmin);

import passport from '../passport.js';

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.CLIENT_URL}/login` }),
  (req, res) => {
    // Set JWT cookie and redirect to frontend
    const token = generateToken(req.user._id);
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
    // Optionally, redirect to a frontend route with user info
    res.redirect(`${process.env.CLIENT_URL}/?google=success`);
  }
);
router.get("/profile", userAuthenticator, AuthController.getProfile);
router.put("/profile", userAuthenticator, avatarUpload.single("avatar"), sanitizeBody, AuthController.updateProfile);
router.put("/change-password", strictAuthLimiter, userAuthenticator, validateChangePassword, AuthController.changePassword);
router.post("/signup", authLimiter, validateSignUp, AuthController.signUp);
router.post("/login", authLimiter, validateLogin, AuthController.login);
router.post("/logout", AuthController.logout);
router.get("/verify-email", AuthController.verifyEmail);

// Address book (authenticated user only)
router.get("/addresses", userAuthenticator, addressController.getAddresses);
router.post("/addresses", userAuthenticator, sanitizeBody, addressController.addAddress);
router.put("/addresses/:id", userAuthenticator, sanitizeBody, addressController.updateAddress);
router.delete("/addresses/:id", userAuthenticator, addressController.deleteAddress);
router.patch("/addresses/:id/default", userAuthenticator, addressController.setDefaultAddress);

// Wishlist (authenticated user only)
router.get("/wishlist", userAuthenticator, wishlistController.getWishlist);
router.post("/wishlist", userAuthenticator, sanitizeBody, wishlistController.addToWishlist);
router.delete("/wishlist/clear", userAuthenticator, wishlistController.clearWishlist);
router.delete("/wishlist/:productId", userAuthenticator, wishlistController.removeFromWishlist);

export default router;
