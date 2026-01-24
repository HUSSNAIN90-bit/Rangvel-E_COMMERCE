import express from "express";
import cartController from "../controllers/cartController.js";
import rateLimit from "express-rate-limit";
import { body, param } from "express-validator";
import { userAuthenticator } from "../middlewares/authenticate.js";

const router = express.Router();

const cartLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 60,
  message: "Too many requests, please try again later.",
});

router.use(cartLimiter);

// Get current user's cart
router.get("/get", userAuthenticator, cartController.getCart);

router.post(
  "/add",
  userAuthenticator,
  body("productId").isMongoId().withMessage("Valid productId is required"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("size").isString().notEmpty().withMessage("Size is required"),
  body("color").optional().isString(),
  cartController.addToCart
);

router.put(
  "/:itemId",
  userAuthenticator,
  body("quantity").isInt({ min: 1 }),
  cartController.updateCartItem
);

router.get("/find/:id",userAuthenticator, cartController.findCartById );
router.delete("/clear", userAuthenticator, cartController.clearCart);
router.delete("/:itemId", userAuthenticator, cartController.removeFromCart);

export default router;
