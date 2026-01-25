import dotenv from "dotenv";
dotenv.config();
import express from "express";
import connectDB from "./config/db.js";
import cors from "cors";
import helmet from "helmet";
// import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import errorHandler from "./middlewares/errorHandler.js";
import path from "path";
import session from 'express-session';
import passport from './passport.js';


const app = express();
const PORT = process.env.PORT || 5000;
app.use(cookieParser());


// const authLimiter = rateLimit({
//   windowMs: 10 * 60 * 1000,
//   max: 1000,
// });

// const productLimiter = rateLimit({
//   windowMs: 1 * 60 * 1000,
//   max: 60,
// });

// const orderLimiter = rateLimit({
//   windowMs: 1 * 60 * 1000,
//   max: 100,
// })

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }, // 🟢 FIX 1
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "http://localhost:5000"], // 🟢 FIX 2
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
      },
    },
  })
);


app.use(
  cors({
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
const uploadsPath = path.join(process.cwd(), "/uploads");

app.use("/uploads", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", process.env.CLIENT_URL);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  next();
});

app.use("/uploads", express.static(uploadsPath));

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  console.error('⚠️  WARNING: SESSION_SECRET is not set. Using a weak default secret. Please set SESSION_SECRET in your environment variables for production.');
}

app.use(session({
  secret: sessionSecret || 'change-this-secret-in-production-' + Date.now(),
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
  }
}));
app.use(passport.initialize());
app.use(passport.session());


connectDB();

import auth from "./routes/auth.js";
import products from "./routes/ProductsRoutes.js";
import orders from "./routes/orderRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

app.use("/api/auth", auth);
app.use("/api/product", products);
app.use("/api/order", orders);
app.use("/api/cart", cartRoutes);
app.use("/api/payment", paymentRoutes);

app.use((err, res) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

app.use(errorHandler);
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
