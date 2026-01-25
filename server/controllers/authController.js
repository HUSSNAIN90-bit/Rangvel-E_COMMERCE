import User from "../models/User.js";
import { validationResult } from "express-validator";
import generateToken from "../utils/generateToken.js";
import sendEmail from '../utils/sendEmail.js';
import crypto from 'crypto';
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
    res.status(200).json({ message: 'Email verified successfully!', status: 'success', user: { id: user._id, name: user.name, email: user.email, address: user.address, city: user.city, postalCode: user.postalCode, mobileNumber: user.mobileNumber } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required", status: "error" });
    }
    
    const trimmedPassword = password.trim();
    if (!trimmedPassword) {
      return res.status(400).json({ message: "Password cannot be empty", status: "error" });
    }
    
    const user = await User.findOne({ email });
    if (!user)
      return res
        .status(400)
        .json({ message: "Invalid credentials", status: "error" });

    // Check if user has a password (Google OAuth users might not have one)
    if (!user.password) {
      return res.status(400).json({ 
        message: "This account was created with Google. Please use Google login.", 
        status: "error" 
      });
    }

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

    const isMatch = await user.comparePassword(trimmedPassword);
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
          avatar: user.avatar,
          address: user.address,
          city: user.city,
          postalCode: user.postalCode,
          mobileNumber: user.mobileNumber,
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
        avatar: user.avatar,
        address: user.address,
        city: user.city,
        postalCode: user.postalCode,
        mobileNumber: user.mobileNumber,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user && req.user.id ? req.user.id : req.user;
    
    // Handle both JSON and FormData
    const name = req.body?.name;
    const address = req.body?.address;
    const city = req.body?.city;
    const postalCode = req.body?.postalCode;
    const mobileNumber = req.body?.mobileNumber;
    const avatarFile = req.file; // From multer
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }

    // Update only provided fields with valid values
    // Handle both JSON and FormData (FormData sends everything as strings)
    if (name !== undefined && name !== null && name !== '') {
      const trimmedName = String(name).trim();
      if (trimmedName.length > 0) {
        user.name = trimmedName;
      }
    }
    
    if (address !== undefined) {
      // Handle null or empty string - clear the field
      const addressStr = address === null || address === '' ? '' : String(address).trim();
      if (addressStr.length === 0) {
        // Allow clearing address by setting to undefined
        user.address = undefined;
      } else if (addressStr.length >= 5) {
        user.address = addressStr;
      } else {
        return res.status(400).json({ 
          message: "Address must be at least 5 characters long", 
          status: "error" 
        });
      }
    }

    if (city !== undefined) {
      const cityStr = city === null || city === '' ? '' : String(city).trim();
      if (cityStr.length === 0) {
        user.city = undefined;
      } else if (cityStr.length >= 2) {
        user.city = cityStr;
      } else {
        return res.status(400).json({ 
          message: "City must be at least 2 characters long", 
          status: "error" 
        });
      }
    }

    if (postalCode !== undefined) {
      const postalStr = postalCode === null || postalCode === '' ? '' : String(postalCode).trim();
      if (postalStr.length === 0) {
        user.postalCode = undefined;
      } else if (postalStr.length >= 5 && postalStr.length <= 10) {
        user.postalCode = postalStr;
      } else {
        return res.status(400).json({ 
          message: "Postal code must be between 5 and 10 characters", 
          status: "error" 
        });
      }
    }
    
    if (mobileNumber !== undefined) {
      // Handle null or empty string - clear the field
      const mobileStr = mobileNumber === null || mobileNumber === '' ? '' : String(mobileNumber).trim();
      if (mobileStr.length === 0) {
        user.mobileNumber = undefined;
      } else {
        // Convert to number
        const phoneNum = parseInt(mobileStr, 10);
        // Validate it's a valid number
        if (isNaN(phoneNum) || phoneNum <= 0) {
          return res.status(400).json({ 
            message: "Please provide a valid phone number", 
            status: "error" 
          });
        }
        user.mobileNumber = phoneNum;
      }
    }

    // Handle avatar upload
    if (avatarFile) {
      // Delete old avatar if it exists and is not external URL
      if (user.avatar && !user.avatar.startsWith('http')) {
        const oldAvatarPath = path.join(__dirname, '..', user.avatar);
        if (fs.existsSync(oldAvatarPath)) {
          fs.unlinkSync(oldAvatarPath);
        }
      }
      
      // Save new avatar path
      user.avatar = `/uploads/avatars/${avatarFile.filename}`;
    }

    await user.save();

    res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        address: user.address,
        city: user.city,
        postalCode: user.postalCode,
        mobileNumber: user.mobileNumber,
      },
    });
  } catch (error) {
    console.error(error);
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ 
        message: errors.join(', '), 
        status: "error" 
      });
    }
    res.status(500).json({ message: "Sorry, something went wrong on the server.", status: "error" });
  }
};

const changePassword = async (req, res) => {
  try {
    const userId = req.user && req.user.id ? req.user.id : req.user;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        message: "Current password and new password are required", 
        status: "error" 
      });
    }

    // Password validation is handled by express-validator middleware
    // Additional check for password complexity
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (newPassword.length < 8 || !passwordRegex.test(newPassword)) {
      return res.status(400).json({ 
        message: "New password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character", 
        status: "error" 
      });
    }

    // Check if new password is same as current password
    if (currentPassword === newPassword) {
      return res.status(400).json({ 
        message: "New password must be different from current password", 
        status: "error" 
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found", status: "error" });
    }

    // Check if user has a password (Google OAuth users might not have one)
    if (!user.password) {
      return res.status(400).json({ 
        message: "Password change not available for this account", 
        status: "error" 
      });
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword.trim());
    if (!isMatch) {
      return res.status(400).json({ 
        message: "Current password is incorrect", 
        status: "error" 
      });
    }

    // Update password
    user.password = newPassword.trim();
    await user.save();

    res.status(200).json({
      status: "success",
      message: "Password changed successfully",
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
  updateProfile,
  changePassword,
};

export default authController;
