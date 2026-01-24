import dotenv from 'dotenv';

dotenv.config();

export const paymentConfig = {
  // Stripe Configuration
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
    enabled: process.env.STRIPE_ENABLED === 'true',
  },

  // JazzCash Configuration
  jazzcash: {
    merchantId: process.env.JAZZCASH_MERCHANT_ID,
    apiKey: process.env.JAZZCASH_API_KEY,
    apiSecret: process.env.JAZZCASH_API_SECRET,
    baseUrl: process.env.JAZZCASH_BASE_URL || 'https://api.jazzcash.com.pk',
    enabled: process.env.JAZZCASH_ENABLED === 'true',
  },

  // EasyPaisa Configuration
  easypaisa: {
    merchantId: process.env.EASYPAISA_MERCHANT_ID,
    apiKey: process.env.EASYPAISA_API_KEY,
    apiSecret: process.env.EASYPAISA_API_SECRET,
    baseUrl: process.env.EASYPAISA_BASE_URL || 'https://api.easypaisa.com.pk',
    enabled: process.env.EASYPAISA_ENABLED === 'true',
  },

  // Bank Transfer Configuration
  bankTransfer: {
    enabled: process.env.BANK_TRANSFER_ENABLED === 'true',
    bankDetails: {
      name: process.env.BANK_NAME || 'Habib Bank Limited',
      accountTitle: process.env.BANK_ACCOUNT_TITLE || 'RANGVEL (PVT) LTD',
      accountNumber: process.env.BANK_ACCOUNT_NUMBER || '1234567890123456',
      iban: process.env.BANK_IBAN || 'PK12HABB1234567890123456',
    },
  },

  // General Payment Settings
  currency: 'PKR',
  taxRate: 0.05, // 5% tax
  shippingCost: {
    standard: 200,
    express: 500,
    freeShippingThreshold: 25000,
  },

  // Security Settings
  security: {
    encryptionKey: process.env.PAYMENT_ENCRYPTION_KEY,
    webhookTimeout: 30000, // 30 seconds
    maxRetries: 3,
  },

  // Production Settings
  production: {
    environment: process.env.NODE_ENV === 'production',
    clientUrl: process.env.CLIENT_URL,
    serverUrl: process.env.SERVER_URL,
    enableLogging: process.env.PAYMENT_LOGGING === 'true',
  },
};

// Validation function
export const validatePaymentConfig = () => {
  const errors = [];

  // Check required environment variables
  if (paymentConfig.production.environment) {
    if (paymentConfig.stripe.enabled && !paymentConfig.stripe.secretKey) {
      errors.push('STRIPE_SECRET_KEY is required for production');
    }
    
    if (paymentConfig.jazzcash.enabled && !paymentConfig.jazzcash.apiKey) {
      errors.push('JAZZCASH_API_KEY is required for production');
    }
    
    if (paymentConfig.easypaisa.enabled && !paymentConfig.easypaisa.apiKey) {
      errors.push('EASYPAISA_API_KEY is required for production');
    }

    if (!paymentConfig.production.clientUrl) {
      errors.push('CLIENT_URL is required for production');
    }

    if (!paymentConfig.production.serverUrl) {
      errors.push('SERVER_URL is required for production');
    }
  }

  if (errors.length > 0) {
    console.error('Payment configuration errors:', errors);
    throw new Error('Payment configuration validation failed');
  }

  return true;
};

export default paymentConfig;
