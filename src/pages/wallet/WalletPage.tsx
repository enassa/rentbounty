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
  InformationCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { 
  fetchWalletSuccess, 
  fetchTransactionsSuccess, 
  fetchWithdrawalsSuccess,
  addWithdrawalRequest
} from '../../store/slices/walletSlice';
import { getDummyTransactions, getDummyWithdrawals } from '../../data/dummyData';
import {
  formatCurrency,
  formatRelativeTime,
  creditsToMoney,
  generateId
} from '../../utils';
import {
  WITHDRAWAL_THRESHOLD,
  PLATFORM_FEE_RATE,
  CREDIT_TO_MONEY_CONVERSION
} from '../../constants';
import type { WithdrawalForm, WithdrawalRequest } from '../../types';
import BuyCreditsModal from '../../components/payment/BuyCreditsModal';

const WalletPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { ownedCredits, earnedCredits, transactions, withdrawalRequests } = useAppSelector((state) => state.wallet);
  const { user } = useAppSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'withdrawals'>('overview');
  const [showBuyCreditsModal, setShowBuyCreditsModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  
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

  const handleCreditsPurchased = () => {
    // Refresh wallet data after successful purchase
    if (user) {
      dispatch(fetchWalletSuccess({ 
        ownedCredits: user.ownedCredits, 
        earnedCredits: user.earnedCredits 
      }));
      
      const userTransactions = getDummyTransactions().filter(t => t.userId === user.id);
      dispatch(fetchTransactionsSuccess(userTransactions));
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
    <div className="h-full bg-secondary-50 dark:bg-secondary-900">
      {/* Modern Header with Integrated Tabs */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Section */}
          <div className="py-6 border-b border-secondary-100 dark:border-secondary-700">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                  Wallet Overview
                </h1>
                <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                  Manage your credits, view transactions, and withdraw earnings
                </p>
              </div>
              
              {/* Quick Actions */}
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowBuyCreditsModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Buy Credits
                </button>
                {canWithdraw && withdrawableAmount >= minimumWithdrawal && (
                  <button
                    onClick={() => setShowWithdrawModal(true)}
                    className="inline-flex items-center px-4 py-2 border border-secondary-300 dark:border-secondary-600 rounded-lg shadow-sm text-sm font-medium text-secondary-700 dark:text-secondary-300 bg-white dark:bg-secondary-800 hover:bg-secondary-50 dark:hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                    Withdraw
                  </button>
                )}
              </div>
            </div>

            {/* Balance Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
              {/* Total Balance */}
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-primary-100 text-sm font-medium">Total Balance</p>
                    <p className="text-3xl font-bold mt-1">
                      {(ownedCredits + earnedCredits).toLocaleString()}
                    </p>
                    <p className="text-primary-200 text-sm mt-1">
                      ≈ {formatCurrency(creditsToMoney(ownedCredits + earnedCredits))}
                    </p>
                  </div>
                  <WalletIcon className="h-8 w-8 text-primary-200" />
                </div>
              </div>

              {/* Store Credits */}
              <div className="bg-white dark:bg-secondary-800 rounded-xl p-6 border border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-secondary-600 dark:text-secondary-400 text-sm font-medium">Store Credits</p>
                    <p className="text-2xl font-bold text-secondary-900 dark:text-white mt-1">
                      {ownedCredits.toLocaleString()}
                    </p>
                    <p className="text-secondary-500 dark:text-secondary-400 text-sm mt-1">
                      For posting requests
                    </p>
                  </div>
                  <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                    <CreditCardIcon className="h-6 w-6 text-primary-600" />
                  </div>
                </div>
              </div>

              {/* Cashable Credits */}
              <div className="bg-white dark:bg-secondary-800 rounded-xl p-6 border border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-secondary-600 dark:text-secondary-400 text-sm font-medium">Cashable Credits</p>
                    <p className="text-2xl font-bold text-success-600 mt-1">
                      {earnedCredits.toLocaleString()}
                    </p>
                    <p className="text-secondary-500 dark:text-secondary-400 text-sm mt-1">
                      ≈ {formatCurrency(withdrawableAmount)}
                    </p>
                  </div>
                  <div className="p-3 bg-success-100 dark:bg-success-900/30 rounded-lg">
                    <ArrowDownTrayIcon className="h-6 w-6 text-success-600" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="pt-6">
            <nav className="-mb-px flex space-x-8">
              {[
                { 
                  id: 'overview', 
                  label: 'Overview', 
                  icon: ChartBarIcon,
                  count: null
                },
                { 
                  id: 'transactions', 
                  label: 'Transactions', 
                  icon: CurrencyDollarIcon,
                  count: transactions.length
                },
                { 
                  id: 'withdrawals', 
                  label: 'Withdrawals', 
                  icon: ArrowDownTrayIcon,
                  count: withdrawalRequests.length
                }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-secondary-500 dark:text-secondary-400 hover:text-secondary-700 dark:hover:text-secondary-300 hover:border-secondary-300 dark:hover:border-secondary-600'
                  }`}
                >
                  <tab.icon className={`mr-2 h-5 w-5 ${
                    activeTab === tab.id
                      ? 'text-primary-500 dark:text-primary-400'
                      : 'text-secondary-400 group-hover:text-secondary-500'
                  }`} />
                  <span>{tab.label}</span>
                  {tab.count !== null && (
                    <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                      activeTab === tab.id
                        ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                        : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* KYC Status */}
                  {!canWithdraw && (
                    <div className="bg-gradient-to-r from-warning-500 to-warning-600 rounded-xl p-6 text-white">
                      <div className="flex items-start space-x-4">
                        <ExclamationTriangleIcon className="h-8 w-8 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold mb-2">
                            Complete KYC to Unlock Withdrawals
                          </h3>
                          <p className="text-warning-100 mb-4">
                            Verify your identity to withdraw your earned credits and access all wallet features.
                          </p>
                          <button className="bg-white text-warning-600 px-4 py-2 rounded-lg font-medium hover:bg-warning-50 transition-colors">
                            Start Verification
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Recent Activity */}
                  <div className="bg-white dark:bg-secondary-800 rounded-xl border border-secondary-200 dark:border-secondary-700 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                        Recent Activity
                      </h3>
                      <button
                        onClick={() => setActiveTab('transactions')}
                        className="text-primary-600 hover:text-primary-700 text-sm font-medium"
                      >
                        View All →
                      </button>
                    </div>
                    
                    {transactions.length === 0 ? (
                      <div className="text-center py-12">
                        <CurrencyDollarIcon className="h-12 w-12 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                        <p className="text-secondary-500 dark:text-secondary-400">No recent transactions</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {transactions.slice(0, 5).map((transaction) => {
                          const isPositive = !['withdrawal', 'escrow_lock'].includes(transaction.type);
                          return (
                            <div key={transaction.id} className="flex items-center justify-between py-3 border-b border-secondary-100 dark:border-secondary-700 last:border-0">
                              <div className="flex items-center space-x-3">
                                <div className={`p-2 rounded-lg ${
                                  isPositive ? 'bg-success-100 dark:bg-success-900/30' : 'bg-danger-100 dark:bg-danger-900/30'
                                }`}>
                                  {isPositive ? (
                                    <ArrowUpIcon className="h-4 w-4 text-success-600" />
                                  ) : (
                                    <ArrowDownIcon className="h-4 w-4 text-danger-600" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-medium text-secondary-900 dark:text-white">
                                    {transaction.description}
                                  </p>
                                  <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                    {formatRelativeTime(transaction.createdAt)}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className={`font-semibold ${
                                  isPositive ? 'text-success-600' : 'text-danger-600'
                                }`}>
                                  {isPositive ? '+' : '-'}{transaction.amount}
                                </p>
                                <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                  credits
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <button
                      onClick={() => setShowBuyCreditsModal(true)}
                      className="group p-6 bg-white dark:bg-secondary-800 rounded-xl border-2 border-dashed border-secondary-300 dark:border-secondary-600 hover:border-primary-300 dark:hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all duration-200"
                    >
                      <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-lg mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/50 transition-colors">
                          <PlusIcon className="h-6 w-6 text-primary-600" />
                        </div>
                        <h4 className="font-semibold text-secondary-900 dark:text-white mb-2">
                          Buy Credits
                        </h4>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          Purchase credits to post requests with rewards
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab('transactions')}
                      className="group p-6 bg-white dark:bg-secondary-800 rounded-xl border-2 border-dashed border-secondary-300 dark:border-secondary-600 hover:border-primary-300 dark:hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all duration-200"
                    >
                      <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-secondary-100 dark:bg-secondary-700 rounded-lg mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/50 transition-colors">
                          <CurrencyDollarIcon className="h-6 w-6 text-secondary-600 group-hover:text-primary-600 transition-colors" />
                        </div>
                        <h4 className="font-semibold text-secondary-900 dark:text-white mb-2">
                          View Transactions
                        </h4>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          Track all your credit transactions
                        </p>
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab('withdrawals')}
                      disabled={!canWithdraw}
                      className="group p-6 bg-white dark:bg-secondary-800 rounded-xl border-2 border-dashed border-secondary-300 dark:border-secondary-600 hover:border-primary-300 dark:hover:border-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/10 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="text-center">
                        <div className="inline-flex items-center justify-center w-12 h-12 bg-success-100 dark:bg-success-900/30 rounded-lg mb-4 group-hover:bg-primary-200 dark:group-hover:bg-primary-900/50 transition-colors">
                          <ArrowDownTrayIcon className="h-6 w-6 text-success-600 group-hover:text-primary-600 transition-colors" />
                        </div>
                        <h4 className="font-semibold text-secondary-900 dark:text-white mb-2">
                          Withdraw Earnings
                        </h4>
                        <p className="text-sm text-secondary-600 dark:text-secondary-400">
                          {canWithdraw ? 'Convert credits to cash' : 'Complete KYC first'}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'transactions' && (
                <div className="space-y-6">
                  {/* Transaction Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-3">
                          <CurrencyDollarIcon className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">Total Transactions</p>
                          <p className="text-xl font-bold text-secondary-900 dark:text-white">{transactions.length}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-success-100 dark:bg-success-900/30 rounded-lg mr-3">
                          <PlusIcon className="h-5 w-5 text-success-600" />
                        </div>
                        <div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">Credits Earned</p>
                          <p className="text-xl font-bold text-success-600">
                            {transactions.filter(t => t.type === 'reward_earn' || t.type === 'mini_reward').reduce((sum, t) => sum + t.amount, 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-3">
                          <CreditCardIcon className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">Credits Purchased</p>
                          <p className="text-xl font-bold text-primary-600">
                            {transactions.filter(t => t.type === 'purchase').reduce((sum, t) => sum + t.amount, 0)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Transaction History */}
                  <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700">
                    <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-white flex items-center">
                        <ClockIcon className="h-5 w-5 mr-2" />
                        Transaction History
                      </h3>
                    </div>
                    
                    <div className="p-6">
                      {transactions.length === 0 ? (
                        <div className="text-center py-12">
                          <CurrencyDollarIcon className="h-16 w-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                          <h4 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">No transactions yet</h4>
                          <p className="text-secondary-600 dark:text-secondary-400 mb-6">
                            Your transaction history will appear here once you start buying credits or earning rewards.
                          </p>
                          <button
                            onClick={() => setActiveTab('overview')}
                            className="btn-primary"
                          >
                            Buy Your First Credits
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {transactions.map((transaction) => {
                            const isPositive = !['withdrawal', 'escrow_lock'].includes(transaction.type);
                            const getTransactionIcon = () => {
                              switch (transaction.type) {
                                case 'purchase': return CreditCardIcon;
                                case 'reward_earn': return CheckBadgeIcon;
                                case 'mini_reward': return CheckBadgeIcon;
                                case 'escrow_lock': return ClockIcon;
                                case 'withdrawal': return ArrowDownTrayIcon;
                                case 'refund': return ArrowDownTrayIcon;
                                default: return CurrencyDollarIcon;
                              }
                            };
                            const TransactionIcon = getTransactionIcon();
                            
                            return (
                              <div key={transaction.id} className="flex items-center justify-between py-4 border-b border-secondary-200 dark:border-secondary-700 last:border-b-0">
                                <div className="flex items-center space-x-4">
                                  <div className={`p-2 rounded-lg ${
                                    isPositive 
                                      ? 'bg-success-100 dark:bg-success-900/30' 
                                      : 'bg-danger-100 dark:bg-danger-900/30'
                                  }`}>
                                    <TransactionIcon className={`h-5 w-5 ${
                                      isPositive ? 'text-success-600' : 'text-danger-600'
                                    }`} />
                                  </div>
                                  <div>
                                    <p className="font-medium text-secondary-900 dark:text-white">
                                      {transaction.description}
                                    </p>
                                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                      {formatRelativeTime(transaction.createdAt)}
                                    </p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className={`font-semibold ${
                                    isPositive ? 'text-success-600' : 'text-danger-600'
                                  }`}>
                                    {isPositive ? '+' : '-'}{transaction.amount} credits
                                  </p>
                                  <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                    {transaction.creditType === 'owned' ? 'Store' : 'Cashable'}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'withdrawals' && (
                <div className="space-y-6">
                  {/* Withdrawal Stats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-success-100 dark:bg-success-900/30 rounded-lg mr-3">
                          <CurrencyDollarIcon className="h-5 w-5 text-success-600" />
                        </div>
                        <div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">Available to Withdraw</p>
                          <p className="text-xl font-bold text-success-600">{formatCurrency(withdrawableAmount)}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-warning-100 dark:bg-warning-900/30 rounded-lg mr-3">
                          <ClockIcon className="h-5 w-5 text-warning-600" />
                        </div>
                        <div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">Pending Requests</p>
                          <p className="text-xl font-bold text-warning-600">
                            {withdrawalRequests.filter(w => w.status === 'pending').length}
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-3">
                          <CheckBadgeIcon className="h-5 w-5 text-primary-600" />
                        </div>
                        <div>
                          <p className="text-sm text-secondary-600 dark:text-secondary-400">Total Requests</p>
                          <p className="text-xl font-bold text-primary-600">{withdrawalRequests.length}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* KYC Status */}
                  {!canWithdraw && (
                    <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-6">
                      <div className="flex items-start space-x-4">
                        <ExclamationTriangleIcon className="h-8 w-8 text-warning-600 dark:text-warning-400 flex-shrink-0 mt-1" />
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-warning-800 dark:text-warning-200 mb-2">
                            KYC Verification Required
                          </h3>
                          <p className="text-warning-700 dark:text-warning-300 mb-4">
                            You need to complete identity verification before you can withdraw your earned credits. This helps us comply with financial regulations and protect your account.
                          </p>
                          <button className="btn-primary">
                            Start KYC Verification
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Withdrawal Requirements */}
                  <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700 p-6">
                    <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4 flex items-center">
                      <InformationCircleIcon className="h-5 w-5 mr-2" />
                      Withdrawal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-secondary-900 dark:text-white mb-2">Requirements</h4>
                        <ul className="space-y-2 text-sm text-secondary-600 dark:text-secondary-400">
                          <li className="flex items-center">
                            <CheckBadgeIcon className={`h-4 w-4 mr-2 ${canWithdraw ? 'text-success-600' : 'text-secondary-400'}`} />
                            KYC Verification {canWithdraw ? 'Complete' : 'Pending'}
                          </li>
                          <li className="flex items-center">
                            <CheckBadgeIcon className={`h-4 w-4 mr-2 ${withdrawableAmount >= minimumWithdrawal ? 'text-success-600' : 'text-secondary-400'}`} />
                            Minimum {formatCurrency(minimumWithdrawal)}
                          </li>
                          <li className="flex items-center">
                            <CheckBadgeIcon className="h-4 w-4 mr-2 text-success-600" />
                            Valid payment method
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium text-secondary-900 dark:text-white mb-2">Processing</h4>
                        <ul className="space-y-2 text-sm text-secondary-600 dark:text-secondary-400">
                          <li>• Platform fee: {(PLATFORM_FEE_RATE * 100).toFixed(1)}%</li>
                          <li>• Processing time: 1-3 business days</li>
                          <li>• Payment method: Mobile Money</li>
                          <li>• Currency: Ghana Cedis (GHS)</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Quick Withdraw Action */}
                  {canWithdraw && withdrawableAmount >= minimumWithdrawal && (
                    <div className="text-center">
                      <button
                        onClick={() => setShowWithdrawModal(true)}
                        className="btn-primary px-8 py-3 text-lg"
                      >
                        <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                        Request Withdrawal
                      </button>
                      <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-2">
                        Available: {formatCurrency(withdrawableAmount)} • Fee: {formatCurrency(withdrawableAmount * PLATFORM_FEE_RATE)}
                      </p>
                    </div>
                  )}

                  {/* Withdrawal History */}
                  <div className="bg-white dark:bg-secondary-800 rounded-lg border border-secondary-200 dark:border-secondary-700">
                    <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
                      <h3 className="text-lg font-semibold text-secondary-900 dark:text-white flex items-center">
                        <ClockIcon className="h-5 w-5 mr-2" />
                        Withdrawal History
                      </h3>
                    </div>
                    
                    <div className="p-6">
                      {withdrawalRequests.length === 0 ? (
                        <div className="text-center py-12">
                          <ArrowDownTrayIcon className="h-16 w-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                          <h4 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">No withdrawal requests yet</h4>
                          <p className="text-secondary-600 dark:text-secondary-400">
                            {canWithdraw 
                              ? 'Make your first withdrawal request when you have earned enough credits.' 
                              : 'Complete KYC verification to start withdrawing your earned credits.'}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {withdrawalRequests.map((withdrawal) => {
                            const getStatusColor = (status: string) => {
                              switch (status) {
                                case 'approved': return 'text-success-600 bg-success-50 dark:bg-success-900/30';
                                case 'rejected': return 'text-danger-600 bg-danger-50 dark:bg-danger-900/30';
                                case 'partially_approved': return 'text-warning-600 bg-warning-50 dark:bg-warning-900/30';
                                default: return 'text-warning-600 bg-warning-50 dark:bg-warning-900/30';
                              }
                            };
                            
                            return (
                              <div key={withdrawal.id} className="border border-secondary-200 dark:border-secondary-700 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-3">
                                  <div>
                                    <p className="font-medium text-secondary-900 dark:text-white">
                                      Withdrawal Request
                                    </p>
                                    <p className="text-sm text-secondary-500 dark:text-secondary-400">
                                      {formatRelativeTime(withdrawal.createdAt)}
                                    </p>
                                  </div>
                                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(withdrawal.status)}`}>
                                    {withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1).replace('_', ' ')}
                                  </span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <span className="text-secondary-600 dark:text-secondary-400">Requested Amount:</span>
                                    <span className="ml-2 font-medium text-secondary-900 dark:text-white">
                                      {formatCurrency(withdrawal.requestedAmount)}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-secondary-600 dark:text-secondary-400">Net Amount:</span>
                                    <span className="ml-2 font-medium text-success-600">
                                      {formatCurrency(withdrawal.amount)}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-secondary-600 dark:text-secondary-400">Method:</span>
                                    <span className="ml-2 font-medium text-secondary-900 dark:text-white">
                                      {withdrawal.paymentMethod === 'momo' ? 'Mobile Money' : 'Bank Transfer'}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-secondary-600 dark:text-secondary-400">Account:</span>
                                    <span className="ml-2 font-medium text-secondary-900 dark:text-white">
                                      {withdrawal.paymentDetails.accountNumber}
                                    </span>
                                  </div>
                                </div>
                                {withdrawal.rejectionReason && (
                                  <div className="mt-3 p-3 bg-danger-50 dark:bg-danger-900/20 rounded-lg">
                                    <p className="text-sm text-danger-700 dark:text-danger-300">
                                      <strong>Rejection Reason:</strong> {withdrawal.rejectionReason}
                                    </p>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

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

      {/* Buy Credits Modal */}
      <BuyCreditsModal 
        open={showBuyCreditsModal}
        onClose={() => setShowBuyCreditsModal(false)}
        onPurchased={handleCreditsPurchased}
      />
    </div>
  );
};

export default WalletPage;