import express from "express";
import paymentController from "../controllers/paymentController.js";
import { userAuthenticator, adminAuthenticator } from "../middlewares/authenticate.js";
import rateLimit from "express-rate-limit";

const router = express.Router();

// Rate limiting for payment routes
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 payment requests per windowMs
  message: "Too many payment attempts, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all payment routes
router.use(paymentLimiter);

// Create order with payment
router.post(
  "/create",
  userAuthenticator,
  paymentController.createOrderWithPayment
);

// Verify payment status
router.get(
  "/verify/:paymentId",
  userAuthenticator,
  paymentController.verifyPayment
);

// Get payment status
router.get(
  "/status/:paymentId",
  userAuthenticator,
  paymentController.getPaymentStatus
);

// Process refund (admin only)
router.post(
  "/refund/:paymentId",
  adminAuthenticator,
  paymentController.processRefund
);

// Get user payments
router.get(
  "/user",
  userAuthenticator,
  paymentController.getUserPayments
);

// Payment callbacks/webhooks
router.post(
  "/callback/:provider",
  paymentController.handlePaymentCallback
);

export default router;
