import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeftIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ClockIcon,
  UserIcon,
  StarIcon,
  CheckBadgeIcon,
  XMarkIcon,
  ChatBubbleLeftIcon,
  PhoneIcon,
  EnvelopeIcon,
  FlagIcon,
  EyeIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { setCurrentRequest, incrementSubmissionCount, incrementAcceptedSubmissionCount } from '../../store/slices/requestsSlice';
import { addSubmission, acceptSubmission, rejectSubmission, fetchSubmissionsSuccess } from '../../store/slices/submissionsSlice';
import { addEarnedCredits } from '../../store/slices/walletSlice';
import { updateCredibility } from '../../store/slices/authSlice';
import { getDummyRequests, getDummySubmissions } from '../../data/dummyData';
import {
  formatCurrency,
  formatRelativeTime,
  getDaysUntilExpiry,
  isRequestExpiringSoon,
  getCredibilityColor,
  getCredibilityLabel,
  generateId
} from '../../utils';
import { MINI_REWARD_CREDITS, CREDIBILITY_INCREASE_ON_ACCEPTANCE } from '../../constants';
import type { Submission, SubmissionForm } from '../../types';

const RequestDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  
  const { currentRequest } = useAppSelector((state) => state.requests);
  const { submissions } = useAppSelector((state) => state.submissions);
  const { user } = useAppSelector((state) => state.auth);
  
  const [showSubmissionForm, setShowSubmissionForm] = useState(false);
  const [submissionForm, setSubmissionForm] = useState<SubmissionForm>({
    title: '',
    description: '',
    location: {
      region: '',
      city: '',
      area: '',
      description: ''
    },
    rent: 0,
    deposit: 0,
    features: [],
    contactInfo: {
      phone: '',
      whatsapp: '',
      email: ''
    }
  });

  useEffect(() => {
    if (id) {
      // Find request from dummy data
      const requests = getDummyRequests();
      const request = requests.find(r => r.id === id);
      if (request) {
        dispatch(setCurrentRequest(request));
      }
      
      // Load submissions for this request
      const allSubmissions = getDummySubmissions();
      dispatch(fetchSubmissionsSuccess(allSubmissions));
    }
  }, [id, dispatch]);

  const requestSubmissions = submissions.filter(s => s.requestId === id);
  const mySubmissions = requestSubmissions.filter(s => s.userId === user?.id);
  const isMyRequest = currentRequest?.userId === user?.id;
  const canSubmit = !isMyRequest && mySubmissions.length === 0;
  
  const daysLeft = currentRequest ? getDaysUntilExpiry(currentRequest.expiryDate) : 0;
  const isExpiringSoon = currentRequest ? isRequestExpiringSoon(currentRequest.expiryDate) : false;
  const isExpired = daysLeft < 0;

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRequest || !user) return;

    const newSubmission: Submission = {
      id: generateId(),
      requestId: currentRequest.id,
      userId: user.id,
      ...submissionForm,
      status: 'pending',
      createdAt: new Date().toISOString(),
      user
    };

    dispatch(addSubmission(newSubmission));
    dispatch(incrementSubmissionCount(currentRequest.id));
    setShowSubmissionForm(false);
    
    // Reset form
    setSubmissionForm({
      title: '',
      description: '',
      location: { region: '', city: '', area: '', description: '' },
      rent: 0,
      deposit: 0,
      features: [],
      contactInfo: { phone: '', whatsapp: '', email: '' }
    });
  };

  const handleAcceptSubmission = (submissionId: string) => {
    dispatch(acceptSubmission(submissionId));
    dispatch(incrementAcceptedSubmissionCount(currentRequest!.id));
    
    // Award mini reward to helper
    const submission = submissions.find(s => s.id === submissionId);
    if (submission?.user) {
      dispatch(addEarnedCredits(MINI_REWARD_CREDITS));
      dispatch(updateCredibility(submission.user.credibilityScore + CREDIBILITY_INCREASE_ON_ACCEPTANCE));
    }
  };

  const handleRejectSubmission = (submissionId: string) => {
    dispatch(rejectSubmission(submissionId));
  };

  if (!currentRequest) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-secondary-900 dark:text-white mb-4">
            Request not found
          </h2>
          <Link to="/feed" className="btn-primary">
            Back to Feed
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => navigate(-1)}
            className="btn-secondary mb-4 flex items-center"
          >
            <ArrowLeftIcon className="h-5 w-5 mr-2" />
            Back
          </button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-secondary-900 dark:text-white mb-4">
                {currentRequest.title}
              </h1>
              
              <div className="flex items-center space-x-6 text-secondary-600 dark:text-secondary-400 mb-4">
                <div className="flex items-center">
                  <MapPinIcon className="h-5 w-5 mr-2" />
                  {currentRequest.location.area}, {currentRequest.location.city}, {currentRequest.location.region}
                </div>
                <div className="flex items-center">
                  <CurrencyDollarIcon className="h-5 w-5 mr-2" />
                  {formatCurrency(currentRequest.budget.min)} - {formatCurrency(currentRequest.budget.max)}
                </div>
                <div className="flex items-center">
                  <ClockIcon className="h-5 w-5 mr-2" />
                  <span className={`font-medium ${
                    isExpired 
                      ? 'text-danger-600' 
                      : isExpiringSoon 
                        ? 'text-warning-600' 
                        : 'text-success-600'
                  }`}>
                    {isExpired 
                      ? 'Expired' 
                      : daysLeft === 0 
                        ? 'Expires today' 
                        : `${daysLeft} days left`
                    }
                  </span>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {currentRequest.hasReward && (
                  <div className="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-lg font-medium">
                    🎁 {currentRequest.reward} credits reward
                  </div>
                )}
                <span className="bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 px-3 py-1 rounded-lg">
                  {currentRequest.propertyType}
                </span>
              </div>
            </div>

            {canSubmit && !isExpired && (
              <button
                onClick={() => setShowSubmissionForm(true)}
                className="btn-primary flex items-center ml-6"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Submit Option
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div className="card">
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
                Description
              </h3>
              <p className="text-secondary-600 dark:text-secondary-300 leading-relaxed">
                {currentRequest.description}
              </p>
            </div>

            {/* Location Details */}
            <div className="card">
              <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
                Location Details
              </h3>
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-secondary-700 dark:text-secondary-300">Region: </span>
                  <span className="text-secondary-600 dark:text-secondary-400">{currentRequest.location.region}</span>
                </div>
                <div>
                  <span className="font-medium text-secondary-700 dark:text-secondary-300">City: </span>
                  <span className="text-secondary-600 dark:text-secondary-400">{currentRequest.location.city}</span>
                </div>
                <div>
                  <span className="font-medium text-secondary-700 dark:text-secondary-300">Area: </span>
                  <span className="text-secondary-600 dark:text-secondary-400">{currentRequest.location.area}</span>
                </div>
                {currentRequest.location.description && (
                  <div>
                    <span className="font-medium text-secondary-700 dark:text-secondary-300">Additional Info: </span>
                    <span className="text-secondary-600 dark:text-secondary-400">{currentRequest.location.description}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Submissions (for request owner) */}
            {isMyRequest && (
              <div className="card">
                <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-4">
                  Submissions ({requestSubmissions.length})
                </h3>
                {requestSubmissions.length === 0 ? (
                  <div className="text-center py-8">
                    <ChatBubbleLeftIcon className="h-16 w-16 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
                    <p className="text-secondary-600 dark:text-secondary-400">
                      No submissions yet. Share your request to get more responses!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {requestSubmissions.map((submission) => (
                      <motion.div
                        key={submission.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="border border-secondary-200 dark:border-secondary-600 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                              <span className="text-white font-medium">
                                {submission.user?.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <h4 className="font-medium text-secondary-900 dark:text-white">
                                {submission.user?.name}
                              </h4>
                              <div className="flex items-center space-x-2">
                                <span className={`text-xs px-2 py-0.5 rounded-full ${getCredibilityColor(submission.user?.credibilityScore || 50)}`}>
                                  {getCredibilityLabel(submission.user?.credibilityScore || 50)}
                                </span>
                                <span className="text-xs text-secondary-500">
                                  {formatRelativeTime(submission.createdAt)}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              submission.status === 'accepted' 
                                ? 'bg-success-100 text-success-800 dark:bg-success-900/30 dark:text-success-300'
                                : submission.status === 'rejected'
                                  ? 'bg-danger-100 text-danger-800 dark:bg-danger-900/30 dark:text-danger-300'
                                  : 'bg-warning-100 text-warning-800 dark:bg-warning-900/30 dark:text-warning-300'
                            }`}>
                              {submission.status}
                            </span>
                            
                            {submission.status === 'pending' && (
                              <div className="flex space-x-1">
                                <button
                                  onClick={() => handleAcceptSubmission(submission.id)}
                                  className="p-1 text-success-600 hover:bg-success-100 dark:hover:bg-success-900/30 rounded"
                                  title="Accept"
                                >
                                  <CheckCircleIcon className="h-5 w-5" />
                                </button>
                                <button
                                  onClick={() => handleRejectSubmission(submission.id)}
                                  className="p-1 text-danger-600 hover:bg-danger-100 dark:hover:bg-danger-900/30 rounded"
                                  title="Reject"
                                >
                                  <XCircleIcon className="h-5 w-5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <h5 className="font-medium text-secondary-900 dark:text-white mb-2">
                          {submission.title}
                        </h5>
                        <p className="text-secondary-600 dark:text-secondary-300 mb-3">
                          {submission.description}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-4 mb-3">
                          <div>
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Rent: </span>
                            <span className="text-sm text-secondary-600 dark:text-secondary-400">
                              {formatCurrency(submission.rent)}/month
                            </span>
                          </div>
                          {submission.deposit && (
                            <div>
                              <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Deposit: </span>
                              <span className="text-sm text-secondary-600 dark:text-secondary-400">
                                {formatCurrency(submission.deposit)}
                              </span>
                            </div>
                          )}
                        </div>

                        {submission.features.length > 0 && (
                          <div className="mb-3">
                            <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2 block">Features:</span>
                            <div className="flex flex-wrap gap-2">
                              {submission.features.map((feature, index) => (
                                <span key={index} className="bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 px-2 py-1 rounded text-xs">
                                  {feature}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {submission.status === 'accepted' && (
                          <div className="bg-success-50 dark:bg-success-900/20 border border-success-200 dark:border-success-800 rounded-lg p-3">
                            <h6 className="font-medium text-success-800 dark:text-success-300 mb-2">Contact Information</h6>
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
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Request Owner */}
            <div className="card">
              <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                Posted By
              </h3>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-lg">
                    {currentRequest.user?.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium text-secondary-900 dark:text-white">
                    {currentRequest.user?.name}
                  </h4>
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${getCredibilityColor(currentRequest.user?.credibilityScore || 50)}`}>
                      {getCredibilityLabel(currentRequest.user?.credibilityScore || 50)}
                    </span>
                    <span className="text-xs text-secondary-500">
                      {currentRequest.user?.credibilityScore}/100
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-4 text-sm text-secondary-600 dark:text-secondary-400">
                Member since {formatRelativeTime(currentRequest.user?.joinDate || '')}
              </div>
            </div>

            {/* Request Stats */}
            <div className="card">
              <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                Request Stats
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">Posted</span>
                  <span className="font-medium text-secondary-900 dark:text-white">
                    {formatRelativeTime(currentRequest.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">Submissions</span>
                  <span className="font-medium text-secondary-900 dark:text-white">
                    {currentRequest.submissionCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">Accepted</span>
                  <span className="font-medium text-secondary-900 dark:text-white">
                    {currentRequest.acceptedSubmissionCount}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary-600 dark:text-secondary-400">Status</span>
                  <span className={`font-medium ${
                    isExpired 
                      ? 'text-danger-600' 
                      : isExpiringSoon 
                        ? 'text-warning-600' 
                        : 'text-success-600'
                  }`}>
                    {currentRequest.status}
                  </span>
                </div>
              </div>
            </div>

            {/* My Submission Status */}
            {mySubmissions.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-4">
                  My Submission
                </h3>
                {mySubmissions.map((submission) => (
                  <div key={submission.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-secondary-600 dark:text-secondary-400">Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        submission.status === 'accepted' 
                          ? 'bg-success-100 text-success-800'
                          : submission.status === 'rejected'
                            ? 'bg-danger-100 text-danger-800'
                            : 'bg-warning-100 text-warning-800'
                      }`}>
                        {submission.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-secondary-600 dark:text-secondary-400">Submitted</span>
                      <span className="text-sm text-secondary-900 dark:text-white">
                        {formatRelativeTime(submission.createdAt)}
                      </span>
                    </div>
                    {submission.rewardReceived && (
                      <div className="flex items-center justify-between">
                        <span className="text-secondary-600 dark:text-secondary-400">Earned</span>
                        <span className="text-sm font-medium text-success-600">
                          {submission.rewardReceived} credits
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submission Form Modal */}
      <AnimatePresence>
        {showSubmissionForm && (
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
              className="bg-white dark:bg-secondary-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-secondary-900 dark:text-white">
                    Submit Your Option
                  </h3>
                  <button
                    onClick={() => setShowSubmissionForm(false)}
                    className="p-2 hover:bg-secondary-100 dark:hover:bg-secondary-700 rounded-lg"
                  >
                    <XMarkIcon className="h-6 w-6 text-secondary-500" />
                  </button>
                </div>

                <form onSubmit={handleSubmitApplication} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                      Property Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={submissionForm.title}
                      onChange={(e) => setSubmissionForm({ ...submissionForm, title: e.target.value })}
                      className="input-field"
                      placeholder="e.g., Modern 2BR Apartment in East Legon"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                      Description *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={submissionForm.description}
                      onChange={(e) => setSubmissionForm({ ...submissionForm, description: e.target.value })}
                      className="input-field"
                      placeholder="Describe the property in detail..."
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Monthly Rent *
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={submissionForm.rent || ''}
                        onChange={(e) => setSubmissionForm({ ...submissionForm, rent: Number(e.target.value) })}
                        className="input-field"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Deposit
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={submissionForm.deposit || ''}
                        onChange={(e) => setSubmissionForm({ ...submissionForm, deposit: Number(e.target.value) })}
                        className="input-field"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                      Contact Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      value={submissionForm.contactInfo.phone}
                      onChange={(e) => setSubmissionForm({ 
                        ...submissionForm, 
                        contactInfo: { ...submissionForm.contactInfo, phone: e.target.value }
                      })}
                      className="input-field"
                      placeholder="+233 24 123 4567"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={submissionForm.contactInfo.whatsapp || ''}
                        onChange={(e) => setSubmissionForm({ 
                          ...submissionForm, 
                          contactInfo: { ...submissionForm.contactInfo, whatsapp: e.target.value }
                        })}
                        className="input-field"
                        placeholder="+233 24 123 4567"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={submissionForm.contactInfo.email || ''}
                        onChange={(e) => setSubmissionForm({ 
                          ...submissionForm, 
                          contactInfo: { ...submissionForm.contactInfo, email: e.target.value }
                        })}
                        className="input-field"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-4">
                    <button
                      type="button"
                      onClick={() => setShowSubmissionForm(false)}
                      className="btn-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn-primary"
                    >
                      Submit Option
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RequestDetailPage;