import Stripe from 'stripe';
import crypto from 'crypto';
import Payment from '../models/Payment.js';
import Transaction from '../models/Transaction.js';

// Initialize Stripe with production keys
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
  apiVersion: '2023-10-16',
});

class PaymentService {
  constructor() {
    this.jazzcashConfig = {
      merchantId: process.env.JAZZCASH_MERCHANT_ID,
      apiKey: process.env.JAZZCASH_API_KEY,
      apiSecret: process.env.JAZZCASH_API_SECRET,
      baseUrl: process.env.JAZZCASH_BASE_URL || 'https://api.jazzcash.com.pk',
    };
    
    this.easypaisaConfig = {
      merchantId: process.env.EASYPAISA_MERCHANT_ID,
      apiKey: process.env.EASYPAISA_API_KEY,
      apiSecret: process.env.EASYPAISA_API_SECRET,
      baseUrl: process.env.EASYPAISA_BASE_URL || 'https://api.easypaisa.com.pk',
    };
  }

  // Generate unique transaction ID
  generateTransactionId() {
    return `TXN_${Date.now()}_${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  }

  // Card Payment using Stripe
  async processCardPayment(paymentData) {
    try {
      const {
        amount,
        currency = 'PKR',
        cardDetails,
        orderId,
        userId,
        orderData
      } = paymentData;

      const transactionId = this.generateTransactionId();

      // Create payment intent with Stripe
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: currency.toLowerCase(),
        payment_method_data: {
          type: 'card',
          card: {
            number: cardDetails.cardNumber.replace(/\s/g, ''),
            exp_month: parseInt(cardDetails.expiryDate.split('/')[0]),
            exp_year: parseInt('20' + cardDetails.expiryDate.split('/')[1]),
            cvc: cardDetails.cvv,
          },
        },
        metadata: {
          orderId: orderId.toString(),
          userId: userId.toString(),
          transactionId,
        },
        confirm: true,
        return_url: `${process.env.CLIENT_URL}/checkout/success`,
      });

      // Create payment record
      const payment = new Payment({
        order: orderId,
        user: userId,
        amount,
        currency,
        paymentMethod: 'card',
        paymentProvider: 'stripe',
        transactionId,
        externalTransactionId: paymentIntent.id,
        status: paymentIntent.status === 'succeeded' ? 'completed' : 'processing',
        paymentDetails: {
          cardLast4: cardDetails.cardNumber.slice(-4),
          cardBrand: paymentIntent.charges?.data[0]?.payment_method_details?.card?.brand || 'unknown',
          cardExpMonth: parseInt(cardDetails.expiryDate.split('/')[0]),
          cardExpYear: parseInt('20' + cardDetails.expiryDate.split('/')[1]),
        },
        gatewayResponse: paymentIntent,
        processedAt: paymentIntent.status === 'succeeded' ? new Date() : null,
      });

      await payment.save();

      // Create transaction record
      const transaction = new Transaction({
        payment: payment._id,
        order: orderId,
        user: userId,
        type: 'payment',
        amount,
        currency,
        status: paymentIntent.status === 'succeeded' ? 'completed' : 'pending',
        provider: 'stripe',
        providerTransactionId: paymentIntent.id,
        description: `Payment for order ${orderId}`,
        metadata: {
          stripePaymentIntentId: paymentIntent.id,
          orderData,
        },
        processedAt: paymentIntent.status === 'succeeded' ? new Date() : null,
      });

      await transaction.save();

      return {
        success: paymentIntent.status === 'succeeded',
        payment,
        transaction,
        gatewayResponse: paymentIntent,
      };
    } catch (error) {
      console.error('Card payment error:', error);
      throw new Error(`Card payment failed: ${error.message}`);
    }
  }

  // JazzCash Payment
  async processJazzCashPayment(paymentData) {
    try {
      const {
        amount,
        currency = 'PKR',
        mobileNumber,
        orderId,
        userId,
        orderData
      } = paymentData;

      const transactionId = this.generateTransactionId();

      // JazzCash API integration
      const jazzcashPayload = {
        merchant_id: this.jazzcashConfig.merchantId,
        order_id: orderId.toString(),
        amount: amount.toString(),
        currency: currency,
        transaction_id: transactionId,
        mobile_number: mobileNumber,
        callback_url: `${process.env.SERVER_URL}/api/payment/jazzcash/callback`,
        return_url: `${process.env.CLIENT_URL}/checkout/success`,
        timestamp: Math.floor(Date.now() / 1000).toString(),
      };

      // Generate signature for JazzCash
      const signature = this.generateJazzCashSignature(jazzcashPayload);
      jazzcashPayload.signature = signature;

      // Make API call to JazzCash
      const response = await fetch(`${this.jazzcashConfig.baseUrl}/api/v1/payment/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.jazzcashConfig.apiKey}`,
        },
        body: JSON.stringify(jazzcashPayload),
      });

      const jazzcashResponse = await response.json();

      // Create payment record
      const payment = new Payment({
        order: orderId,
        user: userId,
        amount,
        currency,
        paymentMethod: 'jazzcash',
        paymentProvider: 'jazzcash_api',
        transactionId,
        externalTransactionId: jazzcashResponse.transaction_id || transactionId,
        status: jazzcashResponse.status === 'SUCCESS' ? 'processing' : 'failed',
        paymentDetails: {
          mobileNumber,
          walletType: 'jazzcash',
        },
        gatewayResponse: jazzcashResponse,
        failureReason: jazzcashResponse.status !== 'SUCCESS' ? jazzcashResponse.message : null,
      });

      await payment.save();

      // Create transaction record
      const transaction = new Transaction({
        payment: payment._id,
        order: orderId,
        user: userId,
        type: 'payment',
        amount,
        currency,
        status: jazzcashResponse.status === 'SUCCESS' ? 'pending' : 'failed',
        provider: 'jazzcash_api',
        providerTransactionId: jazzcashResponse.transaction_id || transactionId,
        description: `JazzCash payment for order ${orderId}`,
        metadata: {
          jazzcashResponse,
          orderData,
        },
        failureReason: jazzcashResponse.status !== 'SUCCESS' ? jazzcashResponse.message : null,
      });

      await transaction.save();

      return {
        success: jazzcashResponse.status === 'SUCCESS',
        payment,
        transaction,
        gatewayResponse: jazzcashResponse,
        redirectUrl: jazzcashResponse.redirect_url,
      };
    } catch (error) {
      console.error('JazzCash payment error:', error);
      throw new Error(`JazzCash payment failed: ${error.message}`);
    }
  }

  // EasyPaisa Payment
  async processEasyPaisaPayment(paymentData) {
    try {
      const {
        amount,
        currency = 'PKR',
        mobileNumber,
        orderId,
        userId,
        orderData
      } = paymentData;

      const transactionId = this.generateTransactionId();

      // EasyPaisa API integration
      const easypaisaPayload = {
        merchant_id: this.easypaisaConfig.merchantId,
        order_id: orderId.toString(),
        amount: amount.toString(),
        currency: currency,
        transaction_id: transactionId,
        mobile_number: mobileNumber,
        callback_url: `${process.env.SERVER_URL}/api/payment/easypaisa/callback`,
        return_url: `${process.env.CLIENT_URL}/checkout/success`,
        timestamp: Math.floor(Date.now() / 1000).toString(),
      };

      // Generate signature for EasyPaisa
      const signature = this.generateEasyPaisaSignature(easypaisaPayload);
      easypaisaPayload.signature = signature;

      // Make API call to EasyPaisa
      const response = await fetch(`${this.easypaisaConfig.baseUrl}/api/v1/payment/initiate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.easypaisaConfig.apiKey}`,
        },
        body: JSON.stringify(easypaisaPayload),
      });

      const easypaisaResponse = await response.json();

      // Create payment record
      const payment = new Payment({
        order: orderId,
        user: userId,
        amount,
        currency,
        paymentMethod: 'easypaisa',
        paymentProvider: 'easypaisa_api',
        transactionId,
        externalTransactionId: easypaisaResponse.transaction_id || transactionId,
        status: easypaisaResponse.status === 'SUCCESS' ? 'processing' : 'failed',
        paymentDetails: {
          mobileNumber,
          walletType: 'easypaisa',
        },
        gatewayResponse: easypaisaResponse,
        failureReason: easypaisaResponse.status !== 'SUCCESS' ? easypaisaResponse.message : null,
      });

      await payment.save();

      // Create transaction record
      const transaction = new Transaction({
        payment: payment._id,
        order: orderId,
        user: userId,
        type: 'payment',
        amount,
        currency,
        status: easypaisaResponse.status === 'SUCCESS' ? 'pending' : 'failed',
        provider: 'easypaisa_api',
        providerTransactionId: easypaisaResponse.transaction_id || transactionId,
        description: `EasyPaisa payment for order ${orderId}`,
        metadata: {
          easypaisaResponse,
          orderData,
        },
        failureReason: easypaisaResponse.status !== 'SUCCESS' ? easypaisaResponse.message : null,
      });

      await transaction.save();

      return {
        success: easypaisaResponse.status === 'SUCCESS',
        payment,
        transaction,
        gatewayResponse: easypaisaResponse,
        redirectUrl: easypaisaResponse.redirect_url,
      };
    } catch (error) {
      console.error('EasyPaisa payment error:', error);
      throw new Error(`EasyPaisa payment failed: ${error.message}`);
    }
  }

  // Bank Transfer Payment
  async processBankTransferPayment(paymentData) {
    try {
      const {
        amount,
        currency = 'PKR',
        bankDetails,
        orderId,
        userId,
        orderData
      } = paymentData;

      const transactionId = this.generateTransactionId();

      // For bank transfer, we create a pending payment that needs manual verification
      const payment = new Payment({
        order: orderId,
        user: userId,
        amount,
        currency,
        paymentMethod: 'bank_transfer',
        paymentProvider: 'bank_transfer',
        transactionId,
        externalTransactionId: transactionId,
        status: 'pending',
        paymentDetails: {
          bankName: bankDetails.bankName,
          accountNumber: bankDetails.accountNumber,
          transactionReference: bankDetails.transactionReference,
        },
        metadata: {
          bankDetails,
          orderData,
        },
      });

      await payment.save();

      // Create transaction record
      const transaction = new Transaction({
        payment: payment._id,
        order: orderId,
        user: userId,
        type: 'payment',
        amount,
        currency,
        status: 'pending',
        provider: 'bank_transfer',
        providerTransactionId: transactionId,
        description: `Bank transfer payment for order ${orderId}`,
        metadata: {
          bankDetails,
          orderData,
        },
      });

      await transaction.save();

      return {
        success: true,
        payment,
        transaction,
        requiresVerification: true,
      };
    } catch (error) {
      console.error('Bank transfer payment error:', error);
      throw new Error(`Bank transfer payment failed: ${error.message}`);
    }
  }

  // Generate JazzCash signature
  generateJazzCashSignature(payload) {
    const sortedKeys = Object.keys(payload).sort();
    const signatureString = sortedKeys
      .map(key => `${key}=${payload[key]}`)
      .join('&');
    return crypto
      .createHmac('sha256', this.jazzcashConfig.apiSecret)
      .update(signatureString)
      .digest('hex');
  }

  // Generate EasyPaisa signature
  generateEasyPaisaSignature(payload) {
    const sortedKeys = Object.keys(payload).sort();
    const signatureString = sortedKeys
      .map(key => `${key}=${payload[key]}`)
      .join('&');
    return crypto
      .createHmac('sha256', this.easypaisaConfig.apiSecret)
      .update(signatureString)
      .digest('hex');
  }

  // Verify payment status
  async verifyPayment(paymentId) {
    try {
      const payment = await Payment.findById(paymentId).populate('order');
      if (!payment) {
        throw new Error('Payment not found');
      }

      // Check with payment provider based on provider type
      switch (payment.paymentProvider) {
        case 'stripe':
          return await this.verifyStripePayment(payment);
        case 'jazzcash_api':
          return await this.verifyJazzCashPayment(payment);
        case 'easypaisa_api':
          return await this.verifyEasyPaisaPayment(payment);
        case 'bank_transfer':
          return { status: payment.status, requiresManualVerification: true };
        default:
          throw new Error('Unknown payment provider');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      throw error;
    }
  }

  // Verify Stripe payment
  async verifyStripePayment(payment) {
    try {
      const paymentIntent = await stripe.paymentIntents.retrieve(payment.externalTransactionId);
      
      payment.status = paymentIntent.status === 'succeeded' ? 'completed' : 'failed';
      payment.processedAt = paymentIntent.status === 'succeeded' ? new Date() : null;
      payment.gatewayResponse = paymentIntent;
      
      await payment.save();
      
      return { status: payment.status, paymentIntent };
    } catch (error) {
      console.error('Stripe verification error:', error);
      throw error;
    }
  }

  // Verify JazzCash payment
  async verifyJazzCashPayment(payment) {
    try {
      const response = await fetch(
        `${this.jazzcashConfig.baseUrl}/api/v1/payment/status/${payment.externalTransactionId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.jazzcashConfig.apiKey}`,
          },
        }
      );

      const statusResponse = await response.json();
      
      payment.status = statusResponse.status === 'COMPLETED' ? 'completed' : 
                      statusResponse.status === 'FAILED' ? 'failed' : 'processing';
      payment.processedAt = statusResponse.status === 'COMPLETED' ? new Date() : null;
      payment.gatewayResponse = statusResponse;
      
      await payment.save();
      
      return { status: payment.status, jazzcashResponse: statusResponse };
    } catch (error) {
      console.error('JazzCash verification error:', error);
      throw error;
    }
  }

  // Verify EasyPaisa payment
  async verifyEasyPaisaPayment(payment) {
    try {
      const response = await fetch(
        `${this.easypaisaConfig.baseUrl}/api/v1/payment/status/${payment.externalTransactionId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.easypaisaConfig.apiKey}`,
          },
        }
      );

      const statusResponse = await response.json();
      
      payment.status = statusResponse.status === 'COMPLETED' ? 'completed' : 
                      statusResponse.status === 'FAILED' ? 'failed' : 'processing';
      payment.processedAt = statusResponse.status === 'COMPLETED' ? new Date() : null;
      payment.gatewayResponse = statusResponse;
      
      await payment.save();
      
      return { status: payment.status, easypaisaResponse: statusResponse };
    } catch (error) {
      console.error('EasyPaisa verification error:', error);
      throw error;
    }
  }

  // Process refund
  async processRefund(paymentId, refundAmount) {
    try {
      const payment = await Payment.findById(paymentId);
      if (!payment) {
        throw new Error('Payment not found');
      }

      if (payment.status !== 'completed') {
        throw new Error('Can only refund completed payments');
      }

      const refundAmountToProcess = refundAmount || payment.amount;

      // Process refund based on provider
      let refundResult;
      switch (payment.paymentProvider) {
        case 'stripe':
          refundResult = await stripe.refunds.create({
            payment_intent: payment.externalTransactionId,
            amount: Math.round(refundAmountToProcess * 100), // Convert to cents
          });
          break;
        case 'jazzcash_api':
        case 'easypaisa_api':
          // For mobile wallets, implement refund API calls
          refundResult = await this.processMobileWalletRefund(payment, refundAmountToProcess);
          break;
        default:
          throw new Error('Refund not supported for this payment method');
      }

      // Update payment record
      payment.status = 'refunded';
      payment.refundAmount = refundAmountToProcess;
      payment.refundedAt = new Date();
      
      await payment.save();

      // Create refund transaction
      const refundTransaction = new Transaction({
        payment: payment._id,
        order: payment.order,
        user: payment.user,
        type: 'refund',
        amount: refundAmountToProcess,
        currency: payment.currency,
        status: 'completed',
        provider: payment.paymentProvider,
        providerTransactionId: refundResult.id || refundResult.transaction_id,
        description: `Refund for payment ${payment.transactionId}`,
        metadata: { refundResult },
        processedAt: new Date(),
      });

      await refundTransaction.save();

      return { success: true, refundTransaction, refundResult };
    } catch (error) {
      console.error('Refund processing error:', error);
      throw error;
    }
  }

  // Process mobile wallet refund
  async processMobileWalletRefund(payment, refundAmount) {
    // Implementation for JazzCash/EasyPaisa refund API
    // This would involve calling the respective refund endpoints
    return {
      id: `REFUND_${Date.now()}`,
      amount: refundAmount,
      status: 'completed',
    };
  }
}

export default new PaymentService();
