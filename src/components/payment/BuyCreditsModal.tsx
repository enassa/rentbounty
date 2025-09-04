import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { X, CreditCard, Zap, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { addOwnedCredits, addTransaction } from '../../store/slices/walletSlice';
import { updateCredits } from '../../store/slices/authSlice';
import { generateId } from '../../utils';
import type { Transaction } from '../../types';
import {
  initializePaystackPayment,
  initializeLemonSqueezyCheckout,
  setupLemonSqueezyEventHandlers,
  getAvailablePaymentMethods,
  generatePaymentReference,
  formatPaymentAmount,
  validatePaymentAmount
} from '../../services/paymentService';

// Type definitions for payment providers (kept for legacy support)
type LemonWindow = Window & {
  LemonSqueezy?: any;
  PaystackPop?: any;
};

interface Props {
  open: boolean;
  onClose: () => void;
  onPurchased?: () => void;
}



// Credit packages for different payment methods
const creditPackages = [
  { name: 'Starter', credits: 50, price: 10, popular: false },
  { name: 'Basic', credits: 120, price: 20, popular: false },
  { name: 'Popular', credits: 250, price: 40, popular: true },
  { name: 'Power', credits: 400, price: 60, popular: false },
  { name: 'Mega', credits: 700, price: 100, popular: false },
];

// Mobile Money packages (Ghana specific)
const mobilePackages = [
  { name: 'Mini', credits: 25, price: 5 },
  { name: 'Basic', credits: 60, price: 10 },
  { name: 'Standard', credits: 150, price: 25 },
  { name: 'Premium', credits: 300, price: 45 },
  { name: 'Ultimate', credits: 500, price: 70 },
];

// Payment method icons (you can replace these with actual icon files)
const PaymentIcons = {
  visa: () => (
    <div className="h-6 w-10 bg-blue-600 text-white rounded text-xs flex items-center justify-center font-bold">
      VISA
    </div>
  ),
  mastercard: () => (
    <div className="h-6 w-10 bg-red-500 text-white rounded text-xs flex items-center justify-center font-bold">
      MC
    </div>
  ),
  googlepay: () => (
    <div className="h-6 w-10 bg-gray-700 text-white rounded text-xs flex items-center justify-center font-bold">
      GPay
    </div>
  ),
  paypal: () => (
    <div className="h-6 w-10 bg-blue-500 text-white rounded text-xs flex items-center justify-center font-bold">
      PP
    </div>
  ),
  mtn: () => (
    <div className="h-8 w-8 bg-yellow-500 text-black rounded-full text-xs flex items-center justify-center font-bold">
      MTN
    </div>
  ),
  airtel: () => (
    <div className="h-8 w-8 bg-red-600 text-white rounded-full text-xs flex items-center justify-center font-bold">
      AT
    </div>
  ),
  telecel: () => (
    <div className="h-8 w-8 bg-green-600 text-white rounded-full text-xs flex items-center justify-center font-bold">
      TC
    </div>
  ),
};

function showPaymentModal(message: string, type: 'success' | 'error' = 'success', onAfterClose?: () => void) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = createRoot(host);
  const close = () => {
    try { root.unmount(); } catch (e) { /* noop */ }
    if (host.parentNode) host.parentNode.removeChild(host);
    try { onAfterClose?.(); } catch (e) { /* noop */ }
  };

  const bgColor = type === 'success' ? 'bg-success-50 dark:bg-success-900/20' : 'bg-danger-50 dark:bg-danger-900/20';
  const iconColor = type === 'success' ? 'text-success-600' : 'text-danger-600';
  const buttonColor = type === 'success' ? 'bg-success-600 hover:bg-success-700' : 'bg-danger-600 hover:bg-danger-700';

  root.render(
    <div className="fixed inset-0 z-[2147483647] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={close} />
      <div className="relative w-full max-w-md mx-2 sm:mx-auto rounded-xl overflow-hidden shadow-xl
                      bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700">
        <div className={`px-5 py-4 border-b border-secondary-200 dark:border-secondary-700 flex items-center justify-between ${bgColor}`}>
          <h3 className={`text-lg font-semibold ${iconColor}`}>
            {type === 'success' ? 'Payment Successful' : 'Payment Failed'}
          </h3>
          <button onClick={close} className="rounded-full p-2 hover:bg-white/20">
            <X className="w-4 h-4 text-secondary-500" />
          </button>
        </div>
        <div className="p-5">
          <p className="text-sm text-secondary-700 dark:text-secondary-300">{message}</p>
          <div className="mt-4 flex justify-end">
            <button
              onClick={close}
              className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition ${buttonColor}`}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export const BuyCreditsModal: React.FC<Props> = ({ open, onClose, onPurchased }) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { ownedCredits, earnedCredits } = useAppSelector((state) => state.wallet);
  
  const [step, setStep] = useState<'method' | 'package-card' | 'package-mobile'>('method');
  const [isProcessing, setIsProcessing] = useState(false);

  const pollIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const baselineCreditsRef = useRef<number | null>(null);

  const startPollingCredits = () => {
    if (!onPurchased) return;
    if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    if (pollTimeoutRef.current) clearTimeout(pollTimeoutRef.current);

    const currentTotal = ownedCredits + earnedCredits;
    baselineCreditsRef.current = currentTotal;

    pollIntervalRef.current = setInterval(() => {
      try { onPurchased(); } catch {}
    }, 5000);

    pollTimeoutRef.current = setTimeout(() => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
      pollTimeoutRef.current = null;
    }, 2 * 60 * 1000); // 2 minutes timeout
  };

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (pollTimeoutRef.current) clearTimeout(pollTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (baselineCreditsRef.current == null) return;
    const total = ownedCredits + earnedCredits;
    if (total > baselineCreditsRef.current) {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      if (pollTimeoutRef.current) clearTimeout(pollTimeoutRef.current);
      baselineCreditsRef.current = null;
    }
  }, [ownedCredits, earnedCredits]);

  useEffect(() => { 
    if (open) setStep('method'); 
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = original; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);



  // Setup Lemon Squeezy event handlers
  useEffect(() => {
    if (!open) return;
    setupLemonSqueezyEventHandlers(() => {
      showPaymentModal('Payment successful! Your credits will be added shortly.', 'success', () => {
        startPollingCredits();
        onClose();
      });
    });
  }, [open, onClose]);

  const availablePaymentMethods = useMemo(() => getAvailablePaymentMethods(), []);

  const buyWithPaystack = async (amountGHS: number, credits: number) => {
    if (!availablePaymentMethods.paystack) {
      showPaymentModal('Paystack is not configured. Please contact support.', 'error');
      return;
    }
    if (!user) {
      showPaymentModal('Please log in to purchase credits.', 'error');
      return;
    }
    if (!validatePaymentAmount(amountGHS)) {
      showPaymentModal('Invalid payment amount.', 'error');
      return;
    }

    setIsProcessing(true);
    
    try {
      await initializePaystackPayment({
        email: user.email,
        amount: amountGHS,
        currency: 'GHS',
        reference: generatePaymentReference(user.id),
        metadata: { 
          credits,
          userId: user.id,
          creditsPackage: `${credits} credits for GHS ${amountGHS}`
        },
        onSuccess: (reference) => {
          setIsProcessing(false);
          
          // Add credits to wallet
          dispatch(addOwnedCredits(credits));
          dispatch(updateCredits({ 
            owned: ownedCredits + credits, 
            earned: earnedCredits 
          }));

          // Add transaction record
          const transaction: Transaction = {
            id: generateId(),
            userId: user.id,
            type: 'purchase',
            amount: credits,
            creditType: 'owned',
            description: `Purchased ${credits} credits via Paystack (${formatPaymentAmount(amountGHS)})`,
            metadata: { transactionRef: reference },
            createdAt: new Date().toISOString()
          };
          dispatch(addTransaction(transaction));

          showPaymentModal(
            `Payment successful! ${credits} credits have been added to your wallet.`, 
            'success',
            () => {
              onPurchased?.();
              onClose();
            }
          );
        },
        onError: (error) => {
          setIsProcessing(false);
          showPaymentModal(`Payment failed: ${error}`, 'error');
        },
        onClose: () => {
          setIsProcessing(false);
        }
      });
    } catch (error) {
      setIsProcessing(false);
      showPaymentModal(`Payment initialization failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const openLemonSqueezyOverlay = async (credits: number, price: number) => {
    if (!availablePaymentMethods.lemonSqueezy) {
      showPaymentModal('Lemon Squeezy is not configured. Please contact support.', 'error');
      return;
    }
    if (!user) {
      showPaymentModal('Please log in to purchase credits.', 'error');
      return;
    }

    try {
      await initializeLemonSqueezyCheckout({
        email: user.email,
        credits,
        userId: user.id,
        customData: {
          package: `${credits} credits`,
          price: price.toString()
        }
      });
    } catch (error) {
      showPaymentModal(`Checkout failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    }
  };

  const handleCardPayment = (pkg: typeof creditPackages[0]) => {
    openLemonSqueezyOverlay(pkg.credits, pkg.price);
    onClose();
  };

  const handleMobilePayment = (pkg: typeof mobilePackages[0]) => {
    buyWithPaystack(pkg.price, pkg.credits);
  };

  function formatAmount(amount: number, currency: string = 'GHS') {
    return formatPaymentAmount(amount, currency);
  }

  if (!open) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[2147483647] flex items-end sm:items-center justify-center"
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          role="dialog"
          aria-modal="true"
          className="relative w-full sm:max-w-2xl mx-2 sm:mx-auto my-2 sm:my-0 sm:rounded-xl overflow-hidden shadow-xl
                     bg-white dark:bg-secondary-900 border border-secondary-200 dark:border-secondary-700
                     max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 px-4 sm:px-6 py-4 border-b border-secondary-200 dark:border-secondary-700 
                          bg-white dark:bg-secondary-900">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-semibold text-secondary-900 dark:text-white">
                <Zap className="w-6 h-6 text-primary-600" /> 
                Buy Credits
              </h2>
              <button 
                onClick={onClose} 
                className="rounded-full p-2 hover:bg-secondary-100 dark:hover:bg-secondary-800 transition-colors"
              >
                <X className="w-5 h-5 text-secondary-500 dark:text-secondary-400" />
              </button>
            </div>
            <p className="mt-1 text-sm text-secondary-500 dark:text-secondary-400">
              {step === 'method' && 'Choose your preferred payment method.'}
              {step === 'package-card' && 'Select a credit package for card payment.'}
              {step === 'package-mobile' && 'Select a credit package for mobile money.'}
            </p>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-6 flex-1 overflow-y-auto min-h-0">
            {step === 'method' && (
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Card / Online Wallets */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep('package-card')}
                  className="group rounded-xl border-2 border-secondary-200 dark:border-secondary-700 
                           bg-white dark:bg-secondary-800 hover:border-primary-300 dark:hover:border-primary-600
                           hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all text-left p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                      <CreditCard className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-secondary-900 dark:text-white">
                        Card & Digital Wallets
                      </p>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        International payments accepted
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <PaymentIcons.visa />
                    <PaymentIcons.mastercard />
                    <PaymentIcons.googlepay />
                    <PaymentIcons.paypal />
                  </div>
                  
                  <p className="text-xs text-secondary-600 dark:text-secondary-400">
                    Powered by Lemon Squeezy • Secure checkout
                  </p>
                </motion.button>

                {/* Mobile Money */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep('package-mobile')}
                  className="group rounded-xl border-2 border-secondary-200 dark:border-secondary-700 
                           bg-white dark:bg-secondary-800 hover:border-success-300 dark:hover:border-success-600
                           hover:bg-success-50 dark:hover:bg-success-900/20 transition-all text-left p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-3 bg-success-100 dark:bg-success-900/30 rounded-lg">
                      <Smartphone className="w-6 h-6 text-success-600" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-secondary-900 dark:text-white">
                        Mobile Money
                      </p>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        Pay with your mobile wallet
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <PaymentIcons.mtn />
                    <PaymentIcons.airtel />
                    <PaymentIcons.telecel />
                  </div>
                  
                  <p className="text-xs text-secondary-600 dark:text-secondary-400">
                    Powered by Paystack • Available in Ghana
                  </p>
                </motion.button>
              </div>
            )}

            {step === 'package-card' && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {creditPackages.map((pkg, index) => (
                  <motion.div
                    key={pkg.credits}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`relative rounded-xl border-2 bg-white dark:bg-secondary-800 p-6 shadow-sm transition-all hover:shadow-md ${
                      pkg.popular 
                        ? 'border-primary-300 dark:border-primary-600 ring-2 ring-primary-100 dark:ring-primary-900/30' 
                        : 'border-secondary-200 dark:border-secondary-700 hover:border-primary-200 dark:hover:border-primary-700'
                    }`}
                  >
                    {pkg.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-primary-600 text-white text-xs font-medium px-3 py-1 rounded-full">
                          Most Popular
                        </span>
                      </div>
                    )}
                    
                    <div className="text-center">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
                        {pkg.name}
                      </h3>
                      <div className="mb-4">
                        <span className="text-3xl font-bold text-primary-600">
                          {pkg.credits}
                        </span>
                        <span className="text-secondary-500 dark:text-secondary-400 ml-1">
                          credits
                        </span>
                      </div>
                      <div className="mb-6">
                        <span className="text-2xl font-bold text-secondary-900 dark:text-white">
                          ${pkg.price}
                        </span>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                          ≈ ${(pkg.price / pkg.credits).toFixed(3)} per credit
                        </p>
                      </div>
                      <button
                        onClick={() => handleCardPayment(pkg)}
                        disabled={isProcessing}
                        className={`w-full py-3 px-4 rounded-lg font-medium transition-all ${
                          pkg.popular
                            ? 'bg-primary-600 hover:bg-primary-700 text-white'
                            : 'bg-secondary-100 dark:bg-secondary-700 hover:bg-secondary-200 dark:hover:bg-secondary-600 text-secondary-900 dark:text-white'
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {isProcessing ? 'Processing...' : 'Buy Now'}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {step === 'package-mobile' && (
              <div className="grid gap-4 sm:grid-cols-2">
                {mobilePackages.map((pkg, index) => (
                  <motion.button
                    key={pkg.credits}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleMobilePayment(pkg)}
                    disabled={isProcessing || !availablePaymentMethods.paystack}
                    className="group w-full rounded-xl border-2 border-secondary-200 dark:border-secondary-700 
                             bg-white dark:bg-secondary-800 hover:border-success-300 dark:hover:border-success-600
                             hover:bg-success-50 dark:hover:bg-success-900/20 transition-all p-5 text-left shadow-sm
                             disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-secondary-200"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-1">
                          {pkg.name}
                        </h3>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400 mb-2">
                          {pkg.credits} Credits
                        </p>
                        <div className="flex items-center gap-2">
                          <PaymentIcons.mtn />
                          <PaymentIcons.airtel />
                          <PaymentIcons.telecel />
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-success-600 mb-2">
                          {formatPaymentAmount(pkg.price)}
                        </div>
                        <div className="bg-success-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                          {isProcessing ? 'Processing...' : 'Pay Now'}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                ))}
                
                {!availablePaymentMethods.paystack && (
                  <div className="col-span-full mt-4 p-4 bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-700 rounded-lg">
                    <p className="text-sm text-warning-700 dark:text-warning-300">
                      <strong>Note:</strong> Mobile Money payments are currently unavailable. 
                      Please use card payment or contact support.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 sm:p-6 border-t border-secondary-200 dark:border-secondary-700 
                          bg-secondary-50 dark:bg-secondary-800">
            <div className="flex justify-between items-center">
              {step !== 'method' && (
                <button
                  onClick={() => setStep('method')}
                  className="px-4 py-2 text-sm font-medium text-secondary-600 dark:text-secondary-400 
                           hover:text-secondary-900 dark:hover:text-white transition-colors"
                >
                  ← Back to payment methods
                </button>
              )}
              
              <div className="ml-auto">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium border border-secondary-300 dark:border-secondary-600 
                           text-secondary-700 dark:text-secondary-300 hover:bg-secondary-100 dark:hover:bg-secondary-700 
                           rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

export default BuyCreditsModal;