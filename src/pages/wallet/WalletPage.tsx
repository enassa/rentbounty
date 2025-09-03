import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  WalletIcon,
  CurrencyDollarIcon,
  PlusIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  CheckBadgeIcon,
  XCircleIcon,
  CreditCardIcon,
  DevicePhoneMobileIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { 
  fetchWalletSuccess, 
  fetchTransactionsSuccess, 
  fetchWithdrawalsSuccess,
  addWithdrawalRequest,
  addOwnedCredits,
  addTransaction
} from '../../store/slices/walletSlice';
import { updateCredits } from '../../store/slices/authSlice';
import { getDummyTransactions, getDummyWithdrawals } from '../../data/dummyData';
import {
  formatCurrency,
  formatRelativeTime,
  creditsToMoney,
  moneyToCredits,
  generateId
} from '../../utils';
import {
  WITHDRAWAL_THRESHOLD,
  PLATFORM_FEE_RATE,
  CREDIT_TO_MONEY_CONVERSION
} from '../../constants';
import type { WithdrawalForm, Transaction, WithdrawalRequest } from '../../types';

const WalletPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { ownedCredits, earnedCredits, transactions, withdrawalRequests } = useAppSelector((state) => state.wallet);
  const { user } = useAppSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'withdrawals'>('overview');
  const [showAddCredits, setShowAddCredits] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [addCreditsAmount, setAddCreditsAmount] = useState(50);
  
  const [withdrawalForm, setWithdrawalForm] = useState<WithdrawalForm>({
    amount: 0,
    paymentMethod: 'momo',
    paymentDetails: {
      accountNumber: '',
      accountName: '',
      bankName: '',
      momoProvider: 'MTN'
    }
  });

  useEffect(() => {
    if (user) {
      dispatch(fetchWalletSuccess({ 
        ownedCredits: user.ownedCredits, 
        earnedCredits: user.earnedCredits 
      }));
      
      const userTransactions = getDummyTransactions().filter(t => t.userId === user.id);
      dispatch(fetchTransactionsSuccess(userTransactions));
      
      const userWithdrawals = getDummyWithdrawals().filter(w => w.userId === user.id);
      dispatch(fetchWithdrawalsSuccess(userWithdrawals));
    }
  }, [dispatch, user]);

  const canWithdraw = user?.kycStatus === 'verified';
  const withdrawableAmount = creditsToMoney(earnedCredits);
  const minimumWithdrawal = WITHDRAWAL_THRESHOLD;
  const platformFee = withdrawalForm.amount * PLATFORM_FEE_RATE;
  const netAmount = withdrawalForm.amount - platformFee;

  const handleAddCredits = () => {
    if (addCreditsAmount > 0) {
      const creditsToAdd = moneyToCredits(addCreditsAmount);
      dispatch(addOwnedCredits(creditsToAdd));
      dispatch(updateCredits({ 
        owned: ownedCredits + creditsToAdd, 
        earned: earnedCredits 
      }));

      const transaction: Transaction = {
        id: generateId(),
        userId: user!.id,
        type: 'purchase',
        amount: creditsToAdd,
        creditType: 'owned',
        description: `Purchased ${creditsToAdd} credits via Mobile Money`,
        createdAt: new Date().toISOString()
      };

      dispatch(addTransaction(transaction));
      setShowAddCredits(false);
      setAddCreditsAmount(50);
    }
  };

  const handleWithdrawal = () => {
    if (!user || withdrawalForm.amount <= 0 || withdrawalForm.amount > withdrawableAmount) return;

    const withdrawal: WithdrawalRequest = {
      id: generateId(),
      userId: user.id,
      amount: netAmount,
      requestedAmount: withdrawalForm.amount,
      status: 'pending',
      paymentMethod: withdrawalForm.paymentMethod,
      paymentDetails: { ...withdrawalForm.paymentDetails },
      createdAt: new Date().toISOString()
    };

    dispatch(addWithdrawalRequest(withdrawal));
    setShowWithdrawModal(false);
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                My Wallet
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                Manage your credits and withdrawals
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowAddCredits(true)}
                className="btn-secondary flex items-center"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Add Credits
              </button>
              <button
                onClick={() => setShowWithdrawModal(true)}
                disabled={!canWithdraw || withdrawableAmount < minimumWithdrawal}
                className="btn-primary flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                Withdraw
              </button>
            </div>
          </div>

          {/* Balance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Owned Credits */}
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <WalletIcon className="h-8 w-8 mr-3" />
                  <h3 className="text-lg font-semibold">Store Credits</h3>
                </div>
                <div className="bg-white/20 rounded-full p-2">
                  <CreditCardIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-3xl font-bold">{ownedCredits.toLocaleString()}</p>
                <p className="text-primary-100">
                  ≈ {formatCurrency(creditsToMoney(ownedCredits))}
                </p>
                <p className="text-sm text-primary-200">
                  Use for posting requests with rewards
                </p>
              </div>
            </div>

            {/* Earned Credits */}
            <div className="bg-gradient-to-r from-success-500 to-success-600 rounded-xl p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <CurrencyDollarIcon className="h-8 w-8 mr-3" />
                  <h3 className="text-lg font-semibold">Cashable Credits</h3>
                </div>
                <div className="bg-white/20 rounded-full p-2">
                  <ArrowDownTrayIcon className="h-5 w-5" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-3xl font-bold">{earnedCredits.toLocaleString()}</p>
                <p className="text-success-100">
                  ≈ {formatCurrency(withdrawableAmount)}
                </p>
                <p className="text-sm text-success-200">
                  Earned from helping others
                </p>
              </div>
            </div>
          </div>

          {/* KYC Warning */}
          {!canWithdraw && (
            <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4 mb-6">
              <div className="flex items-start space-x-3">
                <ExclamationTriangleIcon className="h-6 w-6 text-warning-600 dark:text-warning-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-warning-800 dark:text-warning-200">
                    KYC Verification Required
                  </h3>
                  <p className="text-sm text-warning-700 dark:text-warning-300 mt-1">
                    Complete your identity verification to withdraw your earned credits.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'transactions', label: 'Transactions' },
              { id: 'withdrawals', label: 'Withdrawals' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm'
                    : 'text-secondary-600 dark:text-secondary-300 hover:text-secondary-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4 flex items-center">
              <InformationCircleIcon className="h-6 w-6 mr-2" />
              Credit System
            </h3>
            <div className="bg-secondary-50 dark:bg-secondary-800 rounded-lg p-4">
              <h5 className="font-medium text-secondary-900 dark:text-white mb-2">
                Current Exchange Rate
              </h5>
              <p className="text-lg font-semibold text-primary-600">
                1 Credit = {formatCurrency(CREDIT_TO_MONEY_CONVERSION)}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              All Transactions
            </h3>
            {transactions.length === 0 ? (
              <div className="text-center py-8">
                <CurrencyDollarIcon className="h-16 w-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                <p className="text-secondary-600 dark:text-secondary-400">
                  No transactions yet
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-secondary-200 dark:border-secondary-700 last:border-b-0">
                    <div>
                      <p className="font-medium text-secondary-900 dark:text-white">
                        {transaction.description}
                      </p>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400">
                        {formatRelativeTime(transaction.createdAt)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`font-medium ${
                        transaction.type === 'withdrawal' || transaction.type === 'escrow_lock' 
                          ? 'text-danger-600' 
                          : 'text-success-600'
                      }`}>
                        {transaction.type === 'withdrawal' || transaction.type === 'escrow_lock' ? '-' : '+'}
                        {transaction.amount} credits
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="space-y-6">
            {withdrawalRequests.length === 0 ? (
              <div className="card text-center py-8">
                <ArrowDownTrayIcon className="h-16 w-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                <p className="text-secondary-600 dark:text-secondary-400">
                  No withdrawal requests yet
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {withdrawalRequests.map((withdrawal) => (
                  <div key={withdrawal.id} className="card">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-secondary-900 dark:text-white">
                          Withdrawal Request
                        </p>
                        <p className="text-sm text-secondary-500 dark:text-secondary-400">
                          {formatRelativeTime(withdrawal.createdAt)}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        withdrawal.status === 'approved' 
                          ? 'text-success-600 bg-success-50' 
                          : withdrawal.status === 'rejected'
                            ? 'text-danger-600 bg-danger-50'
                            : 'text-warning-600 bg-warning-50'
                      }`}>
                        {withdrawal.status}
                      </span>
                    </div>
                    <div className="text-sm">
                      <span className="text-secondary-600 dark:text-secondary-400">Amount:</span>
                      <span className="ml-2 font-medium text-secondary-900 dark:text-white">
                        {formatCurrency(withdrawal.requestedAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Credits Modal */}
      <AnimatePresence>
        {showAddCredits && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-md w-full p-6"
            >
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
                Add Credits
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Amount (GHS)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={addCreditsAmount}
                    onChange={(e) => setAddCreditsAmount(Number(e.target.value))}
                    className="input-field"
                    placeholder="50"
                  />
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    You'll receive {moneyToCredits(addCreditsAmount)} credits
                  </p>
                </div>
              </div>

              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => setShowAddCredits(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddCredits}
                  className="flex-1 btn-primary"
                >
                  Add Credits
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Withdraw Modal */}
      <AnimatePresence>
        {showWithdrawModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-md w-full p-6"
            >
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
                Withdraw Credits
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Amount (GHS)
                  </label>
                  <input
                    type="number"
                    min={minimumWithdrawal}
                    max={withdrawableAmount}
                    value={withdrawalForm.amount || ''}
                    onChange={(e) => setWithdrawalForm({ ...withdrawalForm, amount: Number(e.target.value) })}
                    className="input-field"
                    placeholder={minimumWithdrawal.toString()}
                  />
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    Available: {formatCurrency(withdrawableAmount)}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Account Name
                  </label>
                  <input
                    type="text"
                    value={withdrawalForm.paymentDetails.accountName}
                    onChange={(e) => setWithdrawalForm({ 
                      ...withdrawalForm, 
                      paymentDetails: { ...withdrawalForm.paymentDetails, accountName: e.target.value }
                    })}
                    className="input-field"
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={withdrawalForm.paymentDetails.accountNumber}
                    onChange={(e) => setWithdrawalForm({ 
                      ...withdrawalForm, 
                      paymentDetails: { ...withdrawalForm.paymentDetails, accountNumber: e.target.value }
                    })}
                    className="input-field"
                    placeholder="024 123 4567"
                  />
                </div>

                {withdrawalForm.amount > 0 && (
                  <div className="bg-secondary-50 dark:bg-secondary-700 rounded-lg p-4">
                    <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                      Summary
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Requested:</span>
                        <span>{formatCurrency(withdrawalForm.amount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Fee:</span>
                        <span>-{formatCurrency(platformFee)}</span>
                      </div>
                      <div className="flex justify-between font-medium pt-2 border-t">
                        <span>You'll Receive:</span>
                        <span className="text-success-600">{formatCurrency(netAmount)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-4 mt-6">
                <button
                  onClick={() => setShowWithdrawModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWithdrawal}
                  disabled={withdrawalForm.amount <= 0 || !withdrawalForm.paymentDetails.accountName}
                  className="flex-1 btn-primary disabled:opacity-50"
                >
                  Request Withdrawal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WalletPage;