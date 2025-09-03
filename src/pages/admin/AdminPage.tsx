import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  UsersIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  CheckBadgeIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  FlagIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { fetchAdminDataSuccess, approveWithdrawal, rejectWithdrawal, updateUserKYCStatus } from '../../store/slices/adminSlice';
import { getDummyUsers, getDummyRequests, getDummySubmissions, getDummyWithdrawals } from '../../data/dummyData';
import {
  formatCurrency,
  formatRelativeTime,
  creditsToMoney,
  getCredibilityLabel
} from '../../utils';

const AdminPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { users, withdrawalRequests, systemStats } = useAppSelector((state) => state.admin);
  const { user } = useAppSelector((state) => state.auth);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'withdrawals' | 'kyc'>('overview');

  useEffect(() => {
    // Load admin data
    const allUsers = getDummyUsers();
    const allRequests = getDummyRequests();
    const allSubmissions = getDummySubmissions();
    const allWithdrawals = getDummyWithdrawals();
    
    const stats = {
      totalUsers: allUsers.length,
      totalRequests: allRequests.length,
      totalSubmissions: allSubmissions.length,
      totalCreditsInCirculation: allUsers.reduce((sum, u) => sum + u.ownedCredits + u.earnedCredits, 0),
      totalWithdrawals: allWithdrawals.filter(w => w.status === 'approved').length
    };

    dispatch(fetchAdminDataSuccess({
      users: allUsers,
      flaggedSubmissions: [],
      withdrawalRequests: allWithdrawals,
      systemStats: stats
    }));
  }, [dispatch]);

  const handleApproveWithdrawal = (withdrawalId: string, amount?: number) => {
    dispatch(approveWithdrawal({
      withdrawalId,
      approvedAmount: amount,
      processedBy: user!.id
    }));
  };

  const handleRejectWithdrawal = (withdrawalId: string, reason: string) => {
    dispatch(rejectWithdrawal({
      withdrawalId,
      reason,
      processedBy: user!.id
    }));
  };

  const handleKYCAction = (userId: string, status: 'verified' | 'rejected') => {
    dispatch(updateUserKYCStatus({ userId, kycStatus: status }));
  };

  if (!user || (user.role !== 'superAdmin' && user.role !== 'kycAdmin')) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <ShieldCheckIcon className="h-24 w-24 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">
            Access Denied
          </h2>
          <p className="text-secondary-600 dark:text-secondary-400">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                Admin Dashboard
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                {user.role === 'superAdmin' ? 'System Administration' : 'KYC & Withdrawal Management'}
              </p>
            </div>
            
            <div className="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-lg">
              <span className="font-medium">{user.role === 'superAdmin' ? 'Super Admin' : 'KYC Admin'}</span>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1 mt-6">
            {[
              { id: 'overview', label: 'Overview', icon: ChartBarIcon },
              { id: 'users', label: 'Users', icon: UsersIcon },
              { id: 'withdrawals', label: 'Withdrawals', icon: CurrencyDollarIcon },
              { id: 'kyc', label: 'KYC Requests', icon: DocumentTextIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 flex items-center justify-center py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm'
                    : 'text-secondary-600 dark:text-secondary-300 hover:text-secondary-900 dark:hover:text-white'
                }`}
              >
                <tab.icon className="h-5 w-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <UsersIcon className="h-8 w-8 text-primary-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                      Total Users
                    </p>
                    <p className="text-2xl font-semibold text-secondary-900 dark:text-white">
                      {systemStats.totalUsers}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <DocumentTextIcon className="h-8 w-8 text-success-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                      Total Requests
                    </p>
                    <p className="text-2xl font-semibold text-secondary-900 dark:text-white">
                      {systemStats.totalRequests}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <EyeIcon className="h-8 w-8 text-warning-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                      Total Submissions
                    </p>
                    <p className="text-2xl font-semibold text-secondary-900 dark:text-white">
                      {systemStats.totalSubmissions}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <CurrencyDollarIcon className="h-8 w-8 text-danger-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                      Credits in Circulation
                    </p>
                    <p className="text-2xl font-semibold text-secondary-900 dark:text-white">
                      {systemStats.totalCreditsInCirculation}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="card">
              <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                Recent Activity
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-secondary-200 dark:border-secondary-700">
                  <span className="text-secondary-600 dark:text-secondary-400">New user registered</span>
                  <span className="text-sm text-secondary-500">2 hours ago</span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-secondary-200 dark:border-secondary-700">
                  <span className="text-secondary-600 dark:text-secondary-400">Withdrawal request submitted</span>
                  <span className="text-sm text-secondary-500">4 hours ago</span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <span className="text-secondary-600 dark:text-secondary-400">KYC document uploaded</span>
                  <span className="text-sm text-secondary-500">1 day ago</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              User Management
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-secondary-200 dark:divide-secondary-700">
                <thead className="bg-secondary-50 dark:bg-secondary-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
                      Credibility
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
                      Credits
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
                      KYC Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-secondary-500 dark:text-secondary-400 uppercase tracking-wider">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-secondary-800 divide-y divide-secondary-200 dark:divide-secondary-700">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-medium">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-secondary-900 dark:text-white">
                              {user.name}
                            </div>
                            <div className="text-sm text-secondary-500 dark:text-secondary-400">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-secondary-900 dark:text-white">
                          {user.credibilityScore}/100
                        </span>
                        <div className="text-xs text-secondary-500">
                          {getCredibilityLabel(user.credibilityScore)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-900 dark:text-white">
                        <div>Owned: {user.ownedCredits}</div>
                        <div>Earned: {user.earnedCredits}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          user.kycStatus === 'verified'
                            ? 'bg-success-100 text-success-800'
                            : user.kycStatus === 'rejected'
                              ? 'bg-danger-100 text-danger-800'
                              : 'bg-warning-100 text-warning-800'
                        }`}>
                          {user.kycStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary-500 dark:text-secondary-400">
                        {formatRelativeTime(user.joinDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'withdrawals' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              Withdrawal Requests
            </h3>
            <div className="space-y-4">
              {withdrawalRequests.filter(w => w.status === 'pending').map((withdrawal) => {
                const user = users.find(u => u.id === withdrawal.userId);
                return (
                  <div key={withdrawal.id} className="border border-secondary-200 dark:border-secondary-600 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium">
                            {user?.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-secondary-900 dark:text-white">
                            {user?.name}
                          </h4>
                          <p className="text-sm text-secondary-500">
                            {formatRelativeTime(withdrawal.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-warning-100 text-warning-800 rounded-full text-sm">
                        {withdrawal.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <span className="text-secondary-600 dark:text-secondary-400">Amount:</span>
                        <span className="ml-2 font-medium">{formatCurrency(withdrawal.requestedAmount)}</span>
                      </div>
                      <div>
                        <span className="text-secondary-600 dark:text-secondary-400">Method:</span>
                        <span className="ml-2">{withdrawal.paymentMethod === 'momo' ? 'Mobile Money' : 'Bank Transfer'}</span>
                      </div>
                      <div>
                        <span className="text-secondary-600 dark:text-secondary-400">Account:</span>
                        <span className="ml-2">{withdrawal.paymentDetails.accountNumber}</span>
                      </div>
                      <div>
                        <span className="text-secondary-600 dark:text-secondary-400">Name:</span>
                        <span className="ml-2">{withdrawal.paymentDetails.accountName}</span>
                      </div>
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleApproveWithdrawal(withdrawal.id)}
                        className="btn-primary flex items-center"
                      >
                        <CheckBadgeIcon className="h-4 w-4 mr-2" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectWithdrawal(withdrawal.id, 'Documents not clear')}
                        className="btn-secondary flex items-center"
                      >
                        <XCircleIcon className="h-4 w-4 mr-2" />
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'kyc' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
              KYC Verification Requests
            </h3>
            <div className="space-y-4">
              {users.filter(u => u.kycStatus === 'pending').map((user) => (
                <div key={user.id} className="border border-secondary-200 dark:border-secondary-600 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-secondary-900 dark:text-white">
                          {user.name}
                        </h4>
                        <p className="text-sm text-secondary-500">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-1 bg-warning-100 text-warning-800 rounded-full text-sm">
                      Pending Review
                    </span>
                  </div>

                  <div className="mb-4 text-sm">
                    <div className="mb-2">
                      <span className="text-secondary-600 dark:text-secondary-400">National ID:</span>
                      <span className="ml-2 font-medium">{user.kycDocuments?.nationalId || 'Not provided'}</span>
                    </div>
                    <div>
                      <span className="text-secondary-600 dark:text-secondary-400">Document:</span>
                      <span className="ml-2 text-primary-600">View Document</span>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleKYCAction(user.id, 'verified')}
                      className="btn-primary flex items-center"
                    >
                      <CheckBadgeIcon className="h-4 w-4 mr-2" />
                      Verify
                    </button>
                    <button
                      onClick={() => handleKYCAction(user.id, 'rejected')}
                      className="btn-secondary flex items-center"
                    >
                      <XCircleIcon className="h-4 w-4 mr-2" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;