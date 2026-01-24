import express from "express";

const router = express.Router();

import Order from "../controllers/orderController.js";

import {
  userAuthenticator,
  adminAuthenticator,
  authenticate,
  authenticator
} from "../middlewares/authenticate.js";

router.post("/", userAuthenticator, Order.createOrder);
router.get("/get/user", userAuthenticator, Order.getUserOrders);
router.get("/get/:id", userAuthenticator, Order.getOrderById);
router.get("/getAll",adminAuthenticator,  Order.getAllOrders);
router.put("/:id/status",adminAuthenticator, Order.updateOrder);
router.delete("/delete/:id", authenticate, Order.cancelOrder);

export default router;
