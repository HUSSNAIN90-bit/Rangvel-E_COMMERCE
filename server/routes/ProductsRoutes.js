import express from "express";
import { body, query } from "express-validator";
import productsController from "../controllers/productsController.js";
import multer from "multer";
import {
  userAuthenticator,
  authenticator,
  authenticate,
  adminAuthenticator,
} from "../middlewares/authenticate.js";
import sanitizeBody from "../middlewares/sanitizeBody.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import fs from "fs";
import authController from "../controllers/authController.js";

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    const uploadPath = path.join(__dirname, "..", "uploads", "products");
    fs.mkdirSync(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: function (_req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed!"), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = express.Router();

const createProductValidators = [
  body("name").isString().trim().isLength({ min: 1, max: 100 }),
  body("description").isString().trim().isLength({ min: 1, max: 1000 }),
  body("price").isFloat({ min: 0 }),
  body("category").isString().trim().notEmpty(),
  body("brand").isString().trim().notEmpty(),
  body("colors").isArray().notEmpty(),
  body("stock").custom((value, { req }) => {
    let stockArr = value;
    if (typeof value === "string") {
      try {
        stockArr = JSON.parse(value);
      } catch {
        throw new Error("Stock must be a valid JSON array");
      }
    }
    if (!Array.isArray(stockArr) || stockArr.length === 0) {
      throw new Error("Stock must be a non-empty array");
    }
    stockArr.forEach((item) => {
      if (
        typeof item !== "object" ||
        Array.isArray(item) ||
        item === null ||
        typeof item.color !== "string" ||
        !item.color.trim()
      ) {
        throw new Error("Each stock item must have a valid color");
      }
      if (
        typeof item.sizes !== "object" ||
        Array.isArray(item.sizes) ||
        item.sizes === null
      ) {
        throw new Error("Each stock item must have a sizes object");
      }
      // Ensure sizes are numbers and non-negative
      ["M", "L", "XL"].forEach((size) => {
        if (
          item.sizes[size] !== undefined &&
          (!Number.isInteger(Number(item.sizes[size])) ||
            Number(item.sizes[size]) < 0)
        ) {
          throw new Error("Stock sizes must be non-negative integers");
        }
      });
    });
    return true;
  }),
  body("images").custom((value, { req }) => {
    // Accept if files are uploaded via multer
    if (
      req.files &&
      Array.isArray(req.files) &&
      req.files.length > 0 &&
      req.files.every(
        (f) => typeof f.filename === "string" && f.filename.trim() !== ""
      )
    ) {
      return true;
    }
    // Accept if images is an array of non-empty strings
    if (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every((img) => typeof img === "string" && img.trim() !== "")
    ) {
      return true;
    }
    // Reject if images is an array of objects or empty objects
    if (
      Array.isArray(value) &&
      value.length > 0 &&
      value.every(
        (img) => typeof img === "object" && Object.keys(img).length === 0
      )
    ) {
      throw new Error(
        "Images array contains empty objects. Provide valid image filenames or upload files."
      );
    }
    throw new Error(
      "At least one image is required and must be a valid filename or uploaded file"
    );
  }),
  body("weatherType")
    .isString()
    .trim()
    .notEmpty()
    .isIn(["summer", "winter", "rainy", "all"]),
  body("discount").optional().isFloat({ min: 0, max: 100 }),
  // Fabric Details validation
  body("fabricDetails").custom((value, { req }) => {
    // Accept as object or as separate fields
    if (typeof value === "object" && value !== null) {
      if (!value.material || !value.origin) {
        throw new Error("fabricDetails must include material and origin (array)");
      }
      return true;
    }
    // Accept as separate fields
    if (req.body.material && req.body.origin) {
      return true;
    }
    throw new Error("fabricDetails (object) or material, origin(fields) are required");
  }),
];

const parseJSONFields = (req, res, next) => {
  try {
    if (typeof req.body.colors === "string") {
      req.body.colors = JSON.parse(req.body.colors);
    }
    if (typeof req.body.stock === "string") {
      req.body.stock = JSON.parse(req.body.stock);
    }
    if (typeof req.body.fabricDetails === "string") {
      req.body.fabricDetails = JSON.parse(req.body.fabricDetails);
    }
    // Fix: If images is a string, parse it. If it's multiple fields, keep as array.
    if (typeof req.body.images === "string") {
      req.body.images = [req.body.images];
    }
    if (Array.isArray(req.body.images)) {
      // Already an array, do nothing
    }
    next();
  } catch (error) {
    return res.status(400).json({
      error:
        "Invalid JSON in 'colors', 'stock', 'fabricDetails', or 'images'. Make sure they are valid arrays or objects.",
    });
  }
};

router.get(
  "/get-all",
  [
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("skip").optional().isInt({ min: 0 }),
  ],
  adminAuthenticator,
  productsController.getAllProducts
);
router.get(
  "/get",
  [
    query("limit").optional().isInt({ min: 1, max: 100 }),
    query("skip").optional().isInt({ min: 0 }),
  ],
  productsController.getProducts
);
router.post(
  "/create",
  adminAuthenticator,
  upload.array("images", 5),
  parseJSONFields,
  sanitizeBody,
  createProductValidators,
  productsController.createProduct
);

router.put(
  "/update/:id",
  adminAuthenticator,
  upload.array("images", 5),
  parseJSONFields,
  productsController.updateProduct
);

router.get(
  "/get/search",
  userAuthenticator,
  productsController.searchedProducts
);
router.get("/get/:id", authenticator, productsController.getProductById);
router.get("/get", sanitizeBody, productsController.getProductsByCategory);
router.delete("/:id", adminAuthenticator, productsController.deleteProduct);
router.post(
  "/:id/rate",
  userAuthenticator, // Only logged-in users
  productsController.rateProduct
);
export default router;
