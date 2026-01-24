// import dotenv from "dotenv"
// dotenv.config();
import express from "express";
import AuthController from "../controllers/authController.js";
import rateLimit from "express-rate-limit";
import { body, validationResult } from "express-validator";
import adminController from "../controllers/adminController.js";
import generateToken from "../utils/generateToken.js";
import {
  adminAuthenticator,
  userAuthenticator,
} from "../middlewares/authenticate.js";

const router = express.Router();

const validateSignUp = [
  body("email").isEmail().withMessage("Invalid email address"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long"),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

const validateLogin = [
  body("email").isEmail().withMessage("Invalid email address"),
  body("password").notEmpty().withMessage("Password is required"),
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
router.post("/signup", validateSignUp, AuthController.signUp);
router.post("/login", validateLogin, AuthController.login);
router.post("/logout", AuthController.logout);
router.get("/verify-email", AuthController.verifyEmail);

export default router;
