import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DocumentTextIcon,
  ClockIcon,
  CheckBadgeIcon,
  XCircleIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  PhoneIcon,
  ChatBubbleLeftIcon,
  EnvelopeIcon,
  FunnelIcon,
  EyeIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { fetchMySubmissionsSuccess } from '../../store/slices/submissionsSlice';
import { getDummySubmissions } from '../../data/dummyData';
import {
  formatCurrency,
  formatRelativeTime,
  getSubmissionStatusColor,
  getCredibilityColor,
  getCredibilityLabel
} from '../../utils';
import type { Submission } from '../../types';

const SubmissionsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { mySubmissions, isLoading } = useAppSelector((state) => state.submissions);
  const { user } = useAppSelector((state) => state.auth);
  
  const [filter, setFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'reward'>('newest');

  useEffect(() => {
    if (user) {
      // Load user's submissions from dummy data
      const allSubmissions = getDummySubmissions();
      const userSubmissions = allSubmissions.filter(s => s.userId === user.id);
      dispatch(fetchMySubmissionsSuccess(userSubmissions));
    }
  }, [dispatch, user]);

  // Filter and sort submissions
  const filteredSubmissions = React.useMemo(() => {
    let filtered = mySubmissions;

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(submission => submission.status === filter);
    }

    // Sort submissions
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'reward':
          return (b.rewardReceived || 0) - (a.rewardReceived || 0);
        default:
          return 0;
      }
    });

    return filtered;
  }, [mySubmissions, filter, sortBy]);

  const SubmissionCard: React.FC<{ submission: Submission }> = ({ submission }) => {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="card hover:shadow-md transition-shadow duration-200"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-2">
              {submission.title}
            </h3>
            <Link 
              to={`/requests/${submission.requestId}`}
              className="text-sm text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300 mb-2 block"
            >
              → {submission.request?.title || 'View Request'}
            </Link>
            <div className="flex items-center space-x-4 text-sm text-secondary-600 dark:text-secondary-400">
              <div className="flex items-center">
                <MapPinIcon className="h-4 w-4 mr-1" />
                {submission.location.area}, {submission.location.city}
              </div>
              <div className="flex items-center">
                <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                {formatCurrency(submission.rent)}/month
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {submission.rewardReceived && submission.rewardReceived > 0 && (
              <div className="bg-success-50 dark:bg-success-900/30 text-success-700 dark:text-success-300 px-2 py-1 rounded-md text-xs font-medium">
                +{submission.rewardReceived} credits
              </div>
            )}
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSubmissionStatusColor(submission.status)}`}>
              {submission.status}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-secondary-600 dark:text-secondary-300 mb-4 line-clamp-2">
          {submission.description}
        </p>

        {/* Property Details */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Rent: </span>
            <span className="text-sm text-secondary-600 dark:text-secondary-400">
              {formatCurrency(submission.rent)}/month
            </span>
          </div>
          {submission.deposit && submission.deposit > 0 && (
            <div>
              <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Deposit: </span>
              <span className="text-sm text-secondary-600 dark:text-secondary-400">
                {formatCurrency(submission.deposit)}
              </span>
            </div>
          )}
        </div>

        {/* Features */}
        {submission.features.length > 0 && (
          <div className="mb-4">
            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2 block">Features:</span>
            <div className="flex flex-wrap gap-2">
              {submission.features.slice(0, 3).map((feature, index) => (
                <span key={index} className="bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 px-2 py-1 rounded text-xs">
                  {feature}
                </span>
              ))}
              {submission.features.length > 3 && (
                <span className="text-xs text-secondary-500 dark:text-secondary-400">
                  +{submission.features.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Contact Info (only shown if accepted) */}
        {submission.status === 'accepted' && (
          <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-3 mb-4">
            <h6 className="font-medium text-success-800 dark:text-success-300 mb-2">Your Contact Information</h6>
            <div className="space-y-1 text-sm">
              <div className="flex items-center text-success-700 dark:text-success-400">
                <PhoneIcon className="h-4 w-4 mr-2" />
                {submission.contactInfo.phone}
              </div>
              {submission.contactInfo.whatsapp && (
                <div className="flex items-center text-success-700 dark:text-success-400">
                  <ChatBubbleLeftIcon className="h-4 w-4 mr-2" />
                  {submission.contactInfo.whatsapp}
                </div>
              )}
              {submission.contactInfo.email && (
                <div className="flex items-center text-success-700 dark:text-success-400">
                  <EnvelopeIcon className="h-4 w-4 mr-2" />
                  {submission.contactInfo.email}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Request Details */}
        {submission.request && (
          <div className="bg-secondary-50 dark:bg-secondary-800 rounded-lg p-3 mb-4">
            <h6 className="font-medium text-secondary-900 dark:text-white mb-2">Request Details</h6>
            <div className="space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-secondary-600 dark:text-secondary-400">Budget Range:</span>
                <span className="text-secondary-900 dark:text-white">
                  {formatCurrency(submission.request.budget.min)} - {formatCurrency(submission.request.budget.max)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-secondary-600 dark:text-secondary-400">Property Type:</span>
                <span className="text-secondary-900 dark:text-white">{submission.request.propertyType}</span>
              </div>
              {submission.request.hasReward && (
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">Potential Reward:</span>
                  <span className="text-primary-600 font-medium">{submission.request.reward} credits</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-secondary-200 dark:border-secondary-700">
          <div className="flex items-center space-x-3">
            {submission.request?.user && (
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {submission.request.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-sm font-medium text-secondary-900 dark:text-white">
                    {submission.request.user.name}
                  </span>
                  <div className="flex items-center space-x-1">
                    <span className={`text-xs px-1.5 py-0.5 rounded ${getCredibilityColor(submission.request.user.credibilityScore)}`}>
                      {getCredibilityLabel(submission.request.user.credibilityScore)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <span className="text-sm text-secondary-500 dark:text-secondary-400">
            {formatRelativeTime(submission.createdAt)}
          </span>
        </div>
      </motion.div>
    );
  };

  const getFilterCounts = () => {
    return {
      all: mySubmissions.length,
      pending: mySubmissions.filter(s => s.status === 'pending').length,
      accepted: mySubmissions.filter(s => s.status === 'accepted').length,
      rejected: mySubmissions.filter(s => s.status === 'rejected').length,
    };
  };

  const filterCounts = getFilterCounts();
  const totalEarned = mySubmissions.reduce((sum, s) => sum + (s.rewardReceived || 0), 0);

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                My Submissions
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                Track your property submissions and their status
              </p>
            </div>
            
            <Link to="/feed" className="btn-primary">
              Browse Requests
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DocumentTextIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-primary-600 dark:text-primary-400">
                    Total Submissions
                  </p>
                  <p className="text-2xl font-semibold text-primary-900 dark:text-primary-100">
                    {filterCounts.all}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ClockIcon className="h-6 w-6 text-warning-600 dark:text-warning-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-warning-600 dark:text-warning-400">
                    Pending
                  </p>
                  <p className="text-2xl font-semibold text-warning-900 dark:text-warning-100">
                    {filterCounts.pending}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckBadgeIcon className="h-6 w-6 text-success-600 dark:text-success-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-success-600 dark:text-success-400">
                    Accepted
                  </p>
                  <p className="text-2xl font-semibold text-success-900 dark:text-success-100">
                    {filterCounts.accepted}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <StarIcon className="h-6 w-6 text-secondary-600 dark:text-secondary-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                    Credits Earned
                  </p>
                  <p className="text-2xl font-semibold text-secondary-900 dark:text-secondary-100">
                    {totalEarned}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Status Filter */}
            <div className="flex bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1">
              {(['all', 'pending', 'accepted', 'rejected'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                    filter === status
                      ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm'
                      : 'text-secondary-600 dark:text-secondary-300 hover:text-secondary-900 dark:hover:text-white'
                  }`}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                  <span className="ml-2 text-xs">
                    ({filterCounts[status]})
                  </span>
                </button>
              ))}
            </div>

            {/* Sort Filter */}
            <div className="flex items-center space-x-2">
              <FunnelIcon className="h-5 w-5 text-secondary-500 dark:text-secondary-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-field"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="reward">Highest Reward</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Submissions Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-4 bg-secondary-200 dark:bg-secondary-700 rounded mb-4"></div>
                <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded mb-2"></div>
                <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded mb-4"></div>
                <div className="h-8 bg-secondary-200 dark:bg-secondary-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <DocumentTextIcon className="h-24 w-24 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
              {filter === 'all' ? 'No submissions yet' : `No ${filter} submissions`}
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400 mb-8">
              {filter === 'all' 
                ? 'Start helping others by submitting property options!'
                : `You don't have any ${filter} submissions at the moment.`
              }
            </p>
            {filter === 'all' && (
              <Link to="/feed" className="btn-primary">
                Browse Requests
              </Link>
            )}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <AnimatePresence>
              {filteredSubmissions.map((submission) => (
                <SubmissionCard key={submission.id} submission={submission} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default SubmissionsPage;