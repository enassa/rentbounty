import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, Smartphone, CheckCircle, XCircle } from 'lucide-react';
import { getAvailablePaymentMethods } from '../../services/paymentService';
import BuyCreditsModal from './BuyCreditsModal';

const PaymentTest: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [testResults, setTestResults] = useState<{ [key: string]: boolean | null }>({
    paystack: null,
    lemonSqueezy: null,
  });

  const paymentMethods = getAvailablePaymentMethods();

  const runTests = () => {
    // Test Paystack configuration
    setTestResults(prev => ({ ...prev, paystack: paymentMethods.paystack }));
    
    // Test Lemon Squeezy configuration
    setTestResults(prev => ({ ...prev, lemonSqueezy: paymentMethods.lemonSqueezy }));
  };

  const TestStatus: React.FC<{ status: boolean | null; label: string }> = ({ status, label }) => (
    <div className="flex items-center justify-between p-3 bg-secondary-50 dark:bg-secondary-800 rounded-lg">
      <span className="font-medium text-secondary-900 dark:text-white">{label}</span>
      {status === null ? (
        <span className="text-secondary-500 dark:text-secondary-400">Not tested</span>
      ) : status ? (
        <CheckCircle className="w-5 h-5 text-success-600" />
      ) : (
        <XCircle className="w-5 h-5 text-danger-600" />
      )}
    </div>
  );

  return (
    <div className="card max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold text-secondary-900 dark:text-white mb-6">
        Payment Integration Test
      </h2>

      <div className="space-y-6">
        {/* Configuration Status */}
        <div>
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Configuration Status
          </h3>
          <div className="space-y-3">
            <TestStatus status={testResults.paystack} label="Paystack (Mobile Money)" />
            <TestStatus status={testResults.lemonSqueezy} label="Lemon Squeezy (Cards)" />
          </div>
          <button
            onClick={runTests}
            className="mt-4 btn-secondary"
          >
            Run Configuration Tests
          </button>
        </div>

        {/* Payment Methods Overview */}
        <div>
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Available Payment Methods
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className={`p-4 border-2 rounded-lg transition-colors ${
                paymentMethods.paystack
                  ? 'border-success-300 bg-success-50 dark:bg-success-900/20'
                  : 'border-secondary-300 bg-secondary-50 dark:bg-secondary-800'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <Smartphone className={`w-6 h-6 ${
                  paymentMethods.paystack ? 'text-success-600' : 'text-secondary-500'
                }`} />
                <h4 className="font-medium text-secondary-900 dark:text-white">
                  Mobile Money
                </h4>
              </div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                MTN MoMo, AirtelTigo, Telecel Cash (Ghana)
              </p>
              <p className="text-xs mt-2">
                Status: {paymentMethods.paystack ? 'Configured' : 'Not configured'}
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              className={`p-4 border-2 rounded-lg transition-colors ${
                paymentMethods.lemonSqueezy
                  ? 'border-success-300 bg-success-50 dark:bg-success-900/20'
                  : 'border-secondary-300 bg-secondary-50 dark:bg-secondary-800'
              }`}
            >
              <div className="flex items-center space-x-3 mb-2">
                <CreditCard className={`w-6 h-6 ${
                  paymentMethods.lemonSqueezy ? 'text-success-600' : 'text-secondary-500'
                }`} />
                <h4 className="font-medium text-secondary-900 dark:text-white">
                  Cards & Wallets
                </h4>
              </div>
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                Visa, Mastercard, PayPal, Apple Pay, Google Pay
              </p>
              <p className="text-xs mt-2">
                Status: {paymentMethods.lemonSqueezy ? 'Configured' : 'Not configured'}
              </p>
            </motion.div>
          </div>
        </div>

        {/* Test Payment Modal */}
        <div>
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Test Payment Flow
          </h3>
          <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-700 rounded-lg p-4 mb-4">
            <p className="text-sm text-warning-700 dark:text-warning-300">
              <strong>Note:</strong> This will open the actual payment modal. 
              Make sure you're using test credentials and small amounts for testing.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary"
            disabled={!paymentMethods.paystack && !paymentMethods.lemonSqueezy}
          >
            Open Payment Modal
          </button>
        </div>

        {/* Environment Info */}
        <div>
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Environment Information
          </h3>
          <div className="bg-secondary-50 dark:bg-secondary-800 rounded-lg p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Mode:</span>{' '}
                <span className="text-secondary-600 dark:text-secondary-400">
                  {import.meta.env.MODE || 'development'}
                </span>
              </div>
              <div>
                <span className="font-medium">Paystack Key:</span>{' '}
                <span className="text-secondary-600 dark:text-secondary-400">
                  {import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ? 'Set' : 'Not set'}
                </span>
              </div>
              <div>
                <span className="font-medium">LS Test URL:</span>{' '}
                <span className="text-secondary-600 dark:text-secondary-400">
                  {import.meta.env.VITE_LS_OVERLAY_URL_TEST ? 'Set' : 'Not set'}
                </span>
              </div>
              <div>
                <span className="font-medium">LS Prod URL:</span>{' '}
                <span className="text-secondary-600 dark:text-secondary-400">
                  {import.meta.env.VITE_LS_OVERLAY_URL_PROD ? 'Set' : 'Not set'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Setup Instructions */}
        <div>
          <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
            Setup Instructions
          </h3>
          <div className="space-y-3 text-sm">
            <div className="p-3 bg-info-50 dark:bg-info-900/20 border border-info-200 dark:border-info-700 rounded-lg">
              <p className="text-info-700 dark:text-info-300">
                1. Copy <code>.env.example</code> to <code>.env</code>
              </p>
            </div>
            <div className="p-3 bg-info-50 dark:bg-info-900/20 border border-info-200 dark:border-info-700 rounded-lg">
              <p className="text-info-700 dark:text-info-300">
                2. Add your Paystack public key and Lemon Squeezy checkout URLs
              </p>
            </div>
            <div className="p-3 bg-info-50 dark:bg-info-900/20 border border-info-200 dark:border-info-700 rounded-lg">
              <p className="text-info-700 dark:text-info-300">
                3. Restart the development server to load new environment variables
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      <BuyCreditsModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onPurchased={() => {
          console.log('Payment completed!');
        }}
      />
    </div>
  );
};

export default PaymentTest;