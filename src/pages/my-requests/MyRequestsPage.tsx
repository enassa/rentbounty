import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusIcon,
  ClockIcon,
  EyeIcon,
  CheckBadgeIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  FunnelIcon,
  MapPinIcon,
  GiftIcon,
  UsersIcon,
  PhoneIcon,
  ChatBubbleLeftIcon,
  EnvelopeIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { fetchMyRequestsSuccess, incrementAcceptedSubmissionCount } from '../../store/slices/requestsSlice';
import { acceptSubmission, rejectSubmission } from '../../store/slices/submissionsSlice';
import { getDummyRequests, getDummySubmissions } from '../../data/dummyData';
import {
  formatCurrency,
  formatRelativeTime,
  getDaysUntilExpiry,
  isRequestExpiringSoon,
  getRequestStatusColor,
  getCredibilityColor,
  getCredibilityLabel
} from '../../utils';
import type { Request, Submission } from '../../types';

const MyRequestsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { myRequests, isLoading } = useAppSelector((state) => state.requests);
  const { user } = useAppSelector((state) => state.auth);
  
  const [filter, setFilter] = useState<'all' | 'open' | 'expired' | 'closed'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'expiry'>('newest');
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [requestSubmissions, setRequestSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    if (user) {
      // Load user's requests from dummy data
      const allRequests = getDummyRequests();
      const userRequests = allRequests.filter(r => r.userId === user.id);
      dispatch(fetchMyRequestsSuccess(userRequests));
    }
  }, [dispatch, user]);

  // Load submissions for a specific request
  const loadSubmissions = (request: Request) => {
    const allSubmissions = getDummySubmissions();
    const submissions = allSubmissions.filter(s => s.requestId === request.id);
    setRequestSubmissions(submissions);
    setSelectedRequest(request);
  };

  // Handle accepting a submission
  const handleAcceptSubmission = (submissionId: string) => {
    dispatch(acceptSubmission(submissionId));
    if (selectedRequest) {
      dispatch(incrementAcceptedSubmissionCount(selectedRequest.id));
    }
    // Update local state
    setRequestSubmissions(prev => 
      prev.map(s => s.id === submissionId ? { ...s, status: 'accepted' as const } : s)
    );
  };

  // Handle rejecting a submission
  const handleRejectSubmission = (submissionId: string) => {
    dispatch(rejectSubmission(submissionId));
    // Update local state
    setRequestSubmissions(prev => 
      prev.map(s => s.id === submissionId ? { ...s, status: 'rejected' as const } : s)
    );
  };

  // Filter and sort requests
  const filteredRequests = React.useMemo(() => {
    let filtered = myRequests;

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(request => request.status === filter);
    }

    // Sort requests
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'expiry':
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [myRequests, filter, sortBy]);

  const RequestCard: React.FC<{ request: Request }> = ({ request }) => {
    const daysLeft = getDaysUntilExpiry(request.expiryDate);
    const isExpiringSoon = isRequestExpiringSoon(request.expiryDate);
    const isExpired = daysLeft < 0;

    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="card card-hover group"
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white group-hover:text-primary-600 transition-colors duration-200 mb-2">
              {request.title}
            </h3>
            <div className="flex items-center space-x-4 text-sm text-secondary-600 dark:text-secondary-400">
              <div className="flex items-center">
                <MapPinIcon className="h-4 w-4 mr-1" />
                {request.location.area}, {request.location.city}
              </div>
              <div className="flex items-center">
                <CurrencyDollarIcon className="h-4 w-4 mr-1" />
                {formatCurrency(request.budget.min)} - {formatCurrency(request.budget.max)}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {request.hasReward && (
              <div className="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-2 py-1 rounded-md text-xs font-medium flex items-center">
                <GiftIcon className="h-3 w-3 mr-1" />
                {request.reward} credits
              </div>
            )}
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRequestStatusColor(request.status)}`}>
              {request.status}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-secondary-600 dark:text-secondary-300 mb-4 line-clamp-2">
          {request.description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="flex items-center justify-center text-secondary-600 dark:text-secondary-400">
              <EyeIcon className="h-4 w-4 mr-1" />
              <span className="text-sm">{request.submissionCount}</span>
            </div>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
              Submissions
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center text-secondary-600 dark:text-secondary-400">
              <CheckBadgeIcon className="h-4 w-4 mr-1" />
              <span className="text-sm">{request.acceptedSubmissionCount}</span>
            </div>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
              Accepted
            </p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center text-secondary-600 dark:text-secondary-400">
              <ClockIcon className="h-4 w-4 mr-1" />
              <span className={`text-sm font-medium ${
                isExpired 
                  ? 'text-danger-600' 
                  : isExpiringSoon 
                    ? 'text-warning-600' 
                    : 'text-success-600'
              }`}>
                {isExpired 
                  ? 'Expired' 
                  : daysLeft === 0 
                    ? 'Today' 
                    : `${daysLeft}d`
                }
              </span>
            </div>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-1">
              {isExpired ? 'Expired' : 'Expires'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-secondary-200 dark:border-secondary-700">
          <div className="flex items-center space-x-2">
            <span className="bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 px-2 py-1 rounded text-xs">
              {request.propertyType}
            </span>
            {request.isRewardDistributed && (
              <span className="bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-300 px-2 py-1 rounded text-xs">
                Rewarded
              </span>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-secondary-500 dark:text-secondary-400">
              {formatRelativeTime(request.createdAt)}
            </span>
            {request.submissionCount > 0 && (
              <button
                onClick={() => loadSubmissions(request)}
                className="btn-secondary text-xs px-3 py-1"
              >
                View Submissions
              </button>
            )}
            <Link 
              to={`/requests/${request.id}`}
              className="btn-primary text-xs px-3 py-1"
            >
              Details
            </Link>
          </div>
        </div>
      </motion.div>
    );
  };

  const getFilterCounts = () => {
    return {
      all: myRequests.length,
      open: myRequests.filter(r => r.status === 'open').length,
      expired: myRequests.filter(r => r.status === 'expired').length,
      closed: myRequests.filter(r => r.status === 'closed').length,
    };
  };

  const filterCounts = getFilterCounts();

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                My Requests
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                Manage your property requests and track submissions
              </p>
            </div>
            
            <Link to="/post-request" className="btn-primary flex items-center">
              <PlusIcon className="h-5 w-5 mr-2" />
              New Request
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UsersIcon className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-primary-600 dark:text-primary-400">
                    Total Requests
                  </p>
                  <p className="text-2xl font-semibold text-primary-900 dark:text-primary-100">
                    {filterCounts.all}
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
                    Active
                  </p>
                  <p className="text-2xl font-semibold text-success-900 dark:text-success-100">
                    {filterCounts.open}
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
                    Expired
                  </p>
                  <p className="text-2xl font-semibold text-warning-900 dark:text-warning-100">
                    {filterCounts.expired}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-secondary-50 dark:bg-secondary-800 border border-secondary-200 dark:border-secondary-700 rounded-lg p-4">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CalendarIcon className="h-6 w-6 text-secondary-600 dark:text-secondary-400" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-secondary-600 dark:text-secondary-400">
                    Completed
                  </p>
                  <p className="text-2xl font-semibold text-secondary-900 dark:text-secondary-100">
                    {filterCounts.closed}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Status Filter */}
            <div className="flex bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1">
              {(['all', 'open', 'expired', 'closed'] as const).map((status) => (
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
                <option value="expiry">Expiring Soon</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Requests Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-4 bg-secondary-200 dark:bg-secondary-700 rounded mb-4"></div>
                <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded mb-2"></div>
                <div className="h-3 bg-secondary-200 dark:bg-secondary-700 rounded mb-4"></div>
                <div className="h-8 bg-secondary-200 dark:bg-secondary-700 rounded"></div>
              </div>
            ))}
          </div>
        ) : filteredRequests.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <CalendarIcon className="h-24 w-24 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
              {filter === 'all' ? 'No requests yet' : `No ${filter} requests`}
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400 mb-8">
              {filter === 'all' 
                ? 'Start by posting your first property request!'
                : `You don't have any ${filter} requests at the moment.`
              }
            </p>
            {filter === 'all' && (
              <Link to="/post-request" className="btn-primary">
                Post Your First Request
              </Link>
            )}
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Submissions Modal */}
      <AnimatePresence>
        {selectedRequest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedRequest(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-secondary-200 dark:border-secondary-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-secondary-900 dark:text-white">
                      Submissions for "{selectedRequest.title}"
                    </h3>
                    <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                      {requestSubmissions.length} submissions received
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="p-2 text-secondary-500 hover:text-secondary-700 dark:text-secondary-400 dark:hover:text-secondary-200 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
                {requestSubmissions.length === 0 ? (
                  <div className="text-center py-12">
                    <UsersIcon className="h-16 w-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-secondary-900 dark:text-white mb-2">
                      No submissions yet
                    </h4>
                    <p className="text-secondary-600 dark:text-secondary-400">
                      Share your request to get more responses from the community.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {requestSubmissions.map((submission) => (
                      <div
                        key={submission.id}
                        className="border border-secondary-200 dark:border-secondary-600 rounded-lg p-6"
                      >
                        {/* Submission Header */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-medium text-sm">
                                {submission.user?.name?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-semibold text-secondary-900 dark:text-white">
                                {submission.title}
                              </h4>
                              <div className="flex items-center space-x-2 text-sm text-secondary-600 dark:text-secondary-400">
                                <span>{submission.user?.name || 'Anonymous'}</span>
                                {submission.user?.credibilityScore && (
                                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                    getCredibilityColor(submission.user.credibilityScore)
                                  }`}>
                                    {getCredibilityLabel(submission.user.credibilityScore)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              submission.status === 'accepted' 
                                ? 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300'
                                : submission.status === 'rejected'
                                  ? 'bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-300'
                                  : 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-300'
                            }`}>
                              {submission.status}
                            </span>
                            
                            {submission.status === 'pending' && (
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleAcceptSubmission(submission.id)}
                                  className="p-2 text-success-600 hover:bg-success-100 dark:hover:bg-success-900/30 rounded-lg transition-colors"
                                  title="Accept Submission"
                                >
                                  <CheckCircleIcon className="h-5 w-5" />
                                </button>
                                <button
                                  onClick={() => handleRejectSubmission(submission.id)}
                                  className="p-2 text-danger-600 hover:bg-danger-100 dark:hover:bg-danger-900/30 rounded-lg transition-colors"
                                  title="Reject Submission"
                                >
                                  <XCircleIcon className="h-5 w-5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Submission Content */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Left Column - Details */}
                          <div>
                            <p className="text-secondary-600 dark:text-secondary-300 mb-4">
                              {submission.description}
                            </p>
                            
                            <div className="space-y-3 text-sm">
                              <div className="flex items-center justify-between">
                                <span className="text-secondary-600 dark:text-secondary-400">Rent:</span>
                                <span className="font-medium text-secondary-900 dark:text-white">
                                  {formatCurrency(submission.rent)}
                                </span>
                              </div>
                              {submission.deposit && (
                                <div className="flex items-center justify-between">
                                  <span className="text-secondary-600 dark:text-secondary-400">Deposit:</span>
                                  <span className="font-medium text-secondary-900 dark:text-white">
                                    {formatCurrency(submission.deposit)}
                                  </span>
                                </div>
                              )}
                              <div className="flex items-center justify-between">
                                <span className="text-secondary-600 dark:text-secondary-400">Location:</span>
                                <span className="font-medium text-secondary-900 dark:text-white">
                                  {submission.location.area}, {submission.location.city}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-secondary-600 dark:text-secondary-400">Submitted:</span>
                                <span className="font-medium text-secondary-900 dark:text-white">
                                  {formatRelativeTime(submission.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Right Column - Features & Contact */}
                          <div>
                            {/* Features */}
                            {submission.features.length > 0 && (
                              <div className="mb-4">
                                <h6 className="font-medium text-secondary-900 dark:text-white mb-2">Features:</h6>
                                <div className="flex flex-wrap gap-2">
                                  {submission.features.map((feature, index) => (
                                    <span 
                                      key={index}
                                      className="bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 px-2 py-1 rounded text-xs"
                                    >
                                      {feature}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Contact Info (only shown if accepted) */}
                            {submission.status === 'accepted' && (
                              <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-4">
                                <h6 className="font-medium text-success-800 dark:text-success-300 mb-3">Contact Information</h6>
                                <div className="space-y-2 text-sm">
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
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyRequestsPage;