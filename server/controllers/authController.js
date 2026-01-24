import User from "../models/User.js";
import { validationResult } from "express-validator";
import generateToken from "../utils/generateToken.js";
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';

const signUp = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array().map(e => ({ msg: e.msg })),
        status: "error"
      });
    }

    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User already exists", status: "error" });
    }

    // Generate verification token and expiry (1 min)
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpires = new Date(Date.now() + 60 * 1000); // 1 minute

    const newUser = new User({
      name,
      email,
      password: password.trim(),
      isVerified: false,
      verificationToken,
      verificationTokenExpires,
    });
    await newUser.save();

    // Send verification email
    const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
    try {
      await sendEmail({
        to: newUser.email,
        subject: 'Verify your email',
        text: `Hi ${newUser.name}, please verify your email by clicking this link: ${verifyUrl}`,
        html: `<p>Hi ${newUser.name},</p><p>Please verify your email by clicking the button below:</p><a href="${verifyUrl}" style="background:#4f46e5;color:#fff;padding:10px 20px;border-radius:5px;text-decoration:none;">Verify Email</a><p>This link will expire in 1 minute.</p>`
      });
    } catch (emailErr) {
      await User.findByIdAndDelete(newUser._id); // Rollback user creation
      return res.status(500).json({ message: 'Error sending verification email. Please try again.' });
    }

    res.status(201).json({
      message: "Check your email to verify your account.",
      status: "pending_verification"
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    if (!token) return res.status(400).json({ message: 'Invalid or missing token.', status: 'error' });
    const user = await User.findOne({ verificationToken: token });
    if (!user) return res.status(400).json({ message: 'Invalid or expired token.', status: 'error' });
    if (user.isVerified) return res.status(400).json({ message: 'Email already verified.', status: 'error' });
    if (user.verificationTokenExpires < new Date()) {
      await User.findByIdAndDelete(user._id);
      return res.status(400).json({ message: 'Verification link expired. Please register again.', status: 'error' });
    }
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpires = undefined;
    await user.save();
    // Optionally, auto-login after verification
    const tokenJwt = generateToken(user._id);
    res.cookie("token", tokenJwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
    res.status(200).json({ message: 'Email verified successfully!', status: 'success', user: { id: user._id, name: user.name, email: user.email, address: user.address , mobileNumber: user.mobileNumber } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .json({ message: "Invalid credentials", status: "error" });

    if (!user.isVerified) {
      // Generate new token and expiry
      const verificationToken = crypto.randomBytes(32).toString('hex');
      const verificationTokenExpires = new Date(Date.now() + 60 * 1000); // 1 minute
      user.verificationToken = verificationToken;
      user.verificationTokenExpires = verificationTokenExpires;
      await user.save();

      // Send new verification email
      const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
      await sendEmail({
        to: user.email,
        subject: 'Verify your email',
        text: `Hi ${user.name}, please verify your email by clicking this link: ${verifyUrl}`,
        html: `<p>Hi ${user.name},</p><p>Please verify your email by clicking the button below:</p><a href="${verifyUrl}" style="background:#4f46e5;color:#fff;padding:10px 20px;border-radius:5px;text-decoration:none;">Verify Email</a><p>This link will expire in 1 minute.</p>`
      });

      return res.status(403).json({
        message: "Please verify your email before logging in. A new verification link has been sent to your email.",
        status: "error"
      });
    }

    const isMatch = await user.comparePassword(password.trim());
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Incorrect Password", status: "error" });
    }
    const token = generateToken(user._id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
    // Send login notification email (do not block login if email fails)
    sendEmail({
      to: user.email,
      subject: 'Login Notification',
      text: `Hi ${user.name}, you just logged in!`,
    }).catch(() => {});
    res
      .status(200)
      .json({
        message: "Login successful",
        status: "success",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar, // <-- add this
        },
      });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const logout = async (req, res) => {
  try {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
    res
      .status(200)
      .json({ message: "Logged out successfully", status: "success"  });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user && req.user.id ? req.user.id : req.user;
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }
    res.status(200).json({
      status: "success",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar, // <-- add this
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const authController = {
  signUp,
  getProfile,
  login,
  logout,
  verifyEmail,
};

export default authController;
