import Payment from '../models/Payment.js';
import Transaction from '../models/Transaction.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import paymentService from '../services/paymentService.js';
import mongoose from 'mongoose';
import Joi from 'joi';

// Validation schemas
const cardPaymentSchema = Joi.object({
  paymentMethod: Joi.string().valid('card').required(),
  cardDetails: Joi.object({
    cardNumber: Joi.string().creditCard().required(),
    expiryDate: Joi.string().pattern(/^(0[1-9]|1[0-2])\/([0-9]{2})$/).required(),
    cvv: Joi.string().pattern(/^[0-9]{3,4}$/).required(),
    cardholderName: Joi.string().min(2).max(100).required(),
  }).required(),
  saveCard: Joi.boolean().optional(),
});

const mobileWalletSchema = Joi.object({
  paymentMethod: Joi.string().valid('jazzcash', 'easypaisa').required(),
  mobileNumber: Joi.string().pattern(/^03[0-9]{9}$/).required(),
});

const bankTransferSchema = Joi.object({
  paymentMethod: Joi.string().valid('bank_transfer').required(),
  bankDetails: Joi.object({
    bankName: Joi.string().required(),
    accountNumber: Joi.string().required(),
    transactionReference: Joi.string().required(),
  }).required(),
});

const orderSchema = Joi.object({
  items: Joi.array().items(
    Joi.object({
      product: Joi.string().required(),
      quantity: Joi.number().integer().min(1).required(),
      color: Joi.string().required(),
      size: Joi.string().valid('S', 'M', 'L', 'XL', 'XXL').required(),
    })
  ).min(1).required(),
  shippingAddress: Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    postalCode: Joi.string().required(),
    country: Joi.string().default('Pakistan'),
    deliveryInstructions: Joi.string().optional(),
    shippingMethod: Joi.string().valid('standard', 'express').default('standard'),
  }).required(),
  billingAddress: Joi.object({
    firstName: Joi.string().required(),
    lastName: Joi.string().required(),
    email: Joi.string().email().required(),
    phone: Joi.string().required(),
    address: Joi.string().required(),
    city: Joi.string().required(),
    state: Joi.string().required(),
    postalCode: Joi.string().required(),
    country: Joi.string().default('Pakistan'),
  }).optional(),
});

// Create order and process payment
const createOrderWithPayment = async (req, res) => {
  try {
    // Validate order data
    const { error: orderError, value: orderData } = orderSchema.validate(req.body);
    if (orderError) {
      return res.status(400).json({ error: orderError.details[0].message });
    }

    // Validate payment data based on method
    let paymentValidation;
    switch (req.body.paymentMethod) {
      case 'card':
        paymentValidation = cardPaymentSchema.validate(req.body);
        break;
      case 'jazzcash':
      case 'easypaisa':
        paymentValidation = mobileWalletSchema.validate(req.body);
        break;
      case 'bank_transfer':
        paymentValidation = bankTransferSchema.validate(req.body);
        break;
      default:
        return res.status(400).json({ error: 'Invalid payment method' });
    }

    if (paymentValidation.error) {
      return res.status(400).json({ error: paymentValidation.error.details[0].message });
    }

    const userId = req.user.id;

    // Create order first
    const order = await createOrder(orderData, userId);
    if (!order.success) {
      return res.status(400).json({ error: order.error });
    }

    // Calculate total amount
    const shippingCost = orderData.shippingAddress.shippingMethod === 'express' ? 500 : 200;
    const tax = Math.round(order.totalAmount * 0.05);
    const totalAmount = order.totalAmount + shippingCost + tax;

    // Prepare payment data
    const paymentData = {
      amount: totalAmount,
      currency: 'PKR',
      orderId: order.order._id,
      userId,
      orderData,
      ...req.body,
    };

    // Process payment based on method
    let paymentResult;
    try {
      switch (req.body.paymentMethod) {
        case 'card':
          paymentResult = await paymentService.processCardPayment(paymentData);
          break;
        case 'jazzcash':
          paymentResult = await paymentService.processJazzCashPayment(paymentData);
          break;
        case 'easypaisa':
          paymentResult = await paymentService.processEasyPaisaPayment(paymentData);
          break;
        case 'bank_transfer':
          paymentResult = await paymentService.processBankTransferPayment(paymentData);
          break;
        default:
          throw new Error('Invalid payment method');
      }
    } catch (paymentError) {
      // If payment fails, cancel the order
      await Order.findByIdAndDelete(order.order._id);
      return res.status(400).json({ error: paymentError.message });
    }

    // Update order with payment information
    const updatedOrder = await Order.findByIdAndUpdate(
      order.order._id,
      {
        $set: {
          paymentMethod: req.body.paymentMethod,
          isPaid: paymentResult.success && paymentResult.payment.status === 'completed',
          paidAt: paymentResult.success && paymentResult.payment.status === 'completed' ? new Date() : null,
        },
      },
      { new: true }
    );

    // Clear user's cart
    await Cart.findOneAndUpdate(
      { userId },
      { $set: { items: [] } }
    );

    // Prepare response
    const response = {
      success: paymentResult.success,
      order: updatedOrder,
      payment: paymentResult.payment,
      transaction: paymentResult.transaction,
      message: paymentResult.success ? 'Order created and payment processed successfully' : 'Order created but payment failed',
    };

    // Add redirect URL for mobile wallet payments
    if (paymentResult.redirectUrl) {
      response.redirectUrl = paymentResult.redirectUrl;
    }

    // Add verification requirement for bank transfer
    if (paymentResult.requiresVerification) {
      response.requiresVerification = true;
      response.message = 'Order created. Please complete bank transfer and upload receipt for verification.';
    }

    res.status(201).json(response);
  } catch (error) {
    console.error('Create order with payment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Helper function to create order
const createOrder = async (orderData, userId) => {
  try {
    // Fetch product prices and validate stock
    const itemsWithPrice = [];
    let subtotal = 0;
    let totalItems = 0;

    for (const item of orderData.items) {
      const product = await Product.findById(item.product).select('price discount stock');
      if (!product) {
        return { success: false, error: `Product not found: ${item.product}` };
      }

      const qty = item.quantity || 1;
      const price = product.price;
      const discount = product.discount || 0;
      const discountedPrice = discount > 0 ? price * (1 - discount / 100) : price;

      // Stock check
      const colorStock = product.stock.find(s => s.color === item.color);
      if (!colorStock) {
        return { success: false, error: `Color ${item.color} not available for this product.` };
      }

      const availableQty = colorStock.sizes[item.size];
      if (typeof availableQty !== 'number' || availableQty < qty) {
        return { success: false, error: `Not enough stock for ${item.color} size ${item.size}. Available: ${availableQty || 0}` };
      }

      subtotal += discountedPrice * qty;
      totalItems += qty;
      itemsWithPrice.push({
        product: item.product,
        Quentity: qty,
        color: item.color,
        size: item.size,
        price,
        discount,
        discountedPrice,
      });
    }

    // Generate order ID
    const numericOrderId = Math.floor(100000 + Math.random() * 900000);

    // Create order
    const order = new Order({
      user: userId,
      items: itemsWithPrice,
      shippingAddress: {
        name: `${orderData.shippingAddress.firstName} ${orderData.shippingAddress.lastName}`,
        address: orderData.shippingAddress.address,
        city: orderData.shippingAddress.city,
        postalCode: orderData.shippingAddress.postalCode,
        country: orderData.shippingAddress.country,
        phoneNumber: orderData.shippingAddress.phone,
      },
      billingAddress: orderData.billingAddress ? {
        name: `${orderData.billingAddress.firstName} ${orderData.billingAddress.lastName}`,
        address: orderData.billingAddress.address,
        city: orderData.billingAddress.city,
        postalCode: orderData.billingAddress.postalCode,
        country: orderData.billingAddress.country,
        phoneNumber: orderData.billingAddress.phone,
      } : {
        name: `${orderData.shippingAddress.firstName} ${orderData.shippingAddress.lastName}`,
        address: orderData.shippingAddress.address,
        city: orderData.shippingAddress.city,
        postalCode: orderData.shippingAddress.postalCode,
        country: orderData.shippingAddress.country,
        phoneNumber: orderData.shippingAddress.phone,
      },
      paymentMethod: orderData.paymentMethod || 'Cash on Delivery',
      shippingPrice: orderData.shippingAddress.shippingMethod === 'express' ? 500 : 200,
      totalItems,
      orderId: numericOrderId,
      status: 'pending',
    });

    // Update stock
    for (const item of itemsWithPrice) {
      const qty = item.Quentity || 1;
      await Product.findOneAndUpdate(
        { _id: item.product, 'stock.color': item.color },
        {
          $inc: {
            [`stock.$.sizes.${item.size}`]: -qty,
            sold: qty,
          },
        }
      );
    }

    await order.save();

    return { success: true, order, totalAmount: subtotal };
  } catch (error) {
    console.error('Create order error:', error);
    return { success: false, error: error.message };
  }
};

// Verify payment status
const verifyPayment = async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({ error: 'Invalid payment ID' });
    }

    const verificationResult = await paymentService.verifyPayment(paymentId);
    
    // Update order status if payment is completed
    if (verificationResult.status === 'completed') {
      const payment = await Payment.findById(paymentId);
      if (payment) {
        await Order.findByIdAndUpdate(payment.order, {
          $set: {
            isPaid: true,
            paidAt: new Date(),
            status: 'processing',
          },
        });
      }
    }

    res.json({
      success: true,
      status: verificationResult.status,
      requiresManualVerification: verificationResult.requiresManualVerification,
      ...verificationResult,
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get payment status
const getPaymentStatus = async (req, res) => {
  try {
    const { paymentId } = req.params;
    
    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({ error: 'Invalid payment ID' });
    }

    const payment = await Payment.findById(paymentId)
      .populate('order')
      .populate('user', 'name email');

    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Check if user has access to this payment
    if (payment.user._id.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Process refund
const processRefund = async (req, res) => {
  try {
    const { paymentId } = req.params;
    const { refundAmount } = req.body;

    if (!mongoose.Types.ObjectId.isValid(paymentId)) {
      return res.status(400).json({ error: 'Invalid payment ID' });
    }

    // Check if user is admin or owns the payment
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    if (payment.user.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const refundResult = await paymentService.processRefund(paymentId, refundAmount);

    res.json({
      success: true,
      message: 'Refund processed successfully',
      refundTransaction: refundResult.refundTransaction,
    });
  } catch (error) {
    console.error('Process refund error:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get user payments
const getUserPayments = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const payments = await Payment.find({ user: userId })
      .populate('order', 'orderId status totalPrice')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments({ user: userId });

    res.json({
      success: true,
      payments,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPayments: total,
      },
    });
  } catch (error) {
    console.error('Get user payments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Payment webhooks/callbacks
const handlePaymentCallback = async (req, res) => {
  try {
    const { provider } = req.params;
    const callbackData = req.body;

    // Verify callback signature based on provider
    let isValid = false;
    switch (provider) {
      case 'stripe':
        isValid = await verifyStripeWebhook(callbackData, req.headers['stripe-signature']);
        break;
      case 'jazzcash':
        isValid = await verifyJazzCashCallback(callbackData);
        break;
      case 'easypaisa':
        isValid = await verifyEasyPaisaCallback(callbackData);
        break;
      default:
        return res.status(400).json({ error: 'Invalid provider' });
    }

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid callback signature' });
    }

    // Process callback based on provider
    switch (provider) {
      case 'stripe':
        await handleStripeCallback(callbackData);
        break;
      case 'jazzcash':
        await handleJazzCashCallback(callbackData);
        break;
      case 'easypaisa':
        await handleEasyPaisaCallback(callbackData);
        break;
    }

    res.json({ success: true, message: 'Callback processed successfully' });
  } catch (error) {
    console.error('Payment callback error:', error);
    res.status(500).json({ error: 'Callback processing failed' });
  }
};

// Webhook verification functions
const verifyStripeWebhook = async (payload, signature) => {
  try {
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    
    const event = stripe.webhooks.constructEvent(payload, signature, endpointSecret);
    return !!event;
  } catch (error) {
    console.error('Stripe webhook verification error:', error);
    return false;
  }
};

const verifyJazzCashCallback = async (callbackData) => {
  // Implement JazzCash callback verification
  return true; // Placeholder
};

const verifyEasyPaisaCallback = async (callbackData) => {
  // Implement EasyPaisa callback verification
  return true; // Placeholder
};

// Callback handlers
const handleStripeCallback = async (callbackData) => {
  // Handle Stripe payment callback
};

const handleJazzCashCallback = async (callbackData) => {
  // Handle JazzCash payment callback
};

const handleEasyPaisaCallback = async (callbackData) => {
  // Handle EasyPaisa payment callback
};

export default {
  createOrderWithPayment,
  verifyPayment,
  getPaymentStatus,
  processRefund,
  getUserPayments,
  handlePaymentCallback,
};
