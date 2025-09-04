// Payment service for handling Paystack and Lemon Squeezy integrations

export interface PaymentConfig {
  paystackPublicKey: string;
  lemonSqueezyTestUrl: string;
  lemonSqueezyProdUrl: string;
  isProduction: boolean;
}

export interface PaymentResult {
  success: boolean;
  transactionRef?: string;
  error?: string;
  amount?: number;
  credits?: number;
}

export interface PaystackPaymentOptions {
  email: string;
  amount: number; // in major currency unit (GHS)
  currency: string;
  reference: string;
  metadata?: Record<string, any>;
  onSuccess: (reference: string) => void;
  onError: (error: string) => void;
  onClose: () => void;
}

export interface LemonSqueezyOptions {
  email: string;
  credits: number;
  userId: string;
  customData?: Record<string, any>;
}

// Get payment configuration from environment
export const getPaymentConfig = (): PaymentConfig => {
  return {
    paystackPublicKey: import.meta.env?.VITE_PAYSTACK_PUBLIC_KEY || '',
    lemonSqueezyTestUrl: import.meta.env?.VITE_LS_OVERLAY_URL_TEST || '',
    lemonSqueezyProdUrl: import.meta.env?.VITE_LS_OVERLAY_URL_PROD || '',
    isProduction: import.meta.env?.MODE === 'production'
  };
};

// Check if payment providers are properly configured
export const isPaystackConfigured = (): boolean => {
  const config = getPaymentConfig();
  return !!config.paystackPublicKey && config.paystackPublicKey !== 'pk_test_sample_key';
};

export const isLemonSqueezyConfigured = (): boolean => {
  const config = getPaymentConfig();
  return !!(config.isProduction ? config.lemonSqueezyProdUrl : config.lemonSqueezyTestUrl);
};

// Generate unique payment reference
export const generatePaymentReference = (userId: string, prefix: string = 'RS'): string => {
  return `${prefix}-${Date.now()}-${userId.slice(-6)}`;
};

// Load Paystack script dynamically
export const loadPaystackScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (document.getElementById('paystack-js')) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.id = 'paystack-js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

// Initialize Paystack payment
export const initializePaystackPayment = async (options: PaystackPaymentOptions): Promise<void> => {
  const scriptLoaded = await loadPaystackScript();
  if (!scriptLoaded) {
    options.onError('Failed to load Paystack payment script');
    return;
  }

  const config = getPaymentConfig();
  if (!isPaystackConfigured()) {
    options.onError('Paystack is not properly configured');
    return;
  }

  // Type assertion for Paystack global
  const win = window as any;
  if (!win.PaystackPop) {
    options.onError('Paystack script not loaded properly');
    return;
  }

  try {
    const handler = win.PaystackPop.setup({
      key: config.paystackPublicKey,
      email: options.email,
      amount: options.amount * 100, // Convert to kobo/pesewas
      currency: options.currency,
      ref: options.reference,
      metadata: options.metadata,
      callback: function(response: any) {
        options.onSuccess(response.reference);
      },
      onClose: options.onClose,
    });

    handler.openIframe();
  } catch (error) {
    options.onError(`Payment initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Load Lemon Squeezy script and initialize
export const loadLemonSqueezyScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if ((window as any).LemonSqueezy) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://assets.lemonsqueezy.com/lemon.js';
    script.onload = () => {
      // Initialize Lemon Squeezy
      if (typeof (window as any).createLemonSqueezy === 'function') {
        (window as any).createLemonSqueezy();
      }
      resolve(true);
    };
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
};

// Initialize Lemon Squeezy checkout
export const initializeLemonSqueezyCheckout = async (options: LemonSqueezyOptions): Promise<void> => {
  const scriptLoaded = await loadLemonSqueezyScript();
  if (!scriptLoaded) {
    throw new Error('Failed to load Lemon Squeezy script');
  }

  const config = getPaymentConfig();
  if (!isLemonSqueezyConfigured()) {
    throw new Error('Lemon Squeezy is not properly configured');
  }

  const baseUrl = config.isProduction ? config.lemonSqueezyProdUrl : config.lemonSqueezyTestUrl;
  const params = new URLSearchParams({
    'checkout[email]': options.email,
    'checkout[custom][credits]': options.credits.toString(),
    'checkout[custom][userId]': options.userId,
    ...(options.customData && Object.entries(options.customData).reduce((acc, [key, value]) => {
      acc[`checkout[custom][${key}]`] = String(value);
      return acc;
    }, {} as Record<string, string>))
  });

  const checkoutUrl = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}${params.toString()}`;

  // Try to open in overlay if available, otherwise open in new tab
  const win = window as any;
  if (win.LemonSqueezy?.Url?.Open) {
    win.LemonSqueezy.Url.Open(checkoutUrl);
  } else {
    window.open(checkoutUrl, '_blank');
  }
};

// Setup Lemon Squeezy event handlers
export const setupLemonSqueezyEventHandlers = (onSuccess: () => void): void => {
  const win = window as any;
  if (typeof win.LemonSqueezy?.Setup === 'function') {
    try {
      win.LemonSqueezy.Setup({
        eventHandler: (event: { event?: string }) => {
          if (event?.event === 'Checkout.Success') {
            onSuccess();
          }
        },
      });
    } catch (error) {
      console.warn('Failed to setup Lemon Squeezy event handlers:', error);
    }
  }
};

// Validate payment amount
export const validatePaymentAmount = (amount: number, minAmount: number = 1, maxAmount: number = 10000): boolean => {
  return amount >= minAmount && amount <= maxAmount && !isNaN(amount);
};

// Format currency for display
export const formatPaymentAmount = (amount: number, currency: string = 'GHS'): string => {
  try {
    const locale = currency === 'GHS' ? 'en-GH' : 'en-US';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

// Payment method availability
export const getAvailablePaymentMethods = () => {
  return {
    paystack: isPaystackConfigured(),
    lemonSqueezy: isLemonSqueezyConfigured()
  };
};