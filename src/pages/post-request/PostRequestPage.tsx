import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  CurrencyDollarIcon,
  MapPinIcon,
  CalendarIcon,
  InformationCircleIcon,
  GiftIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { addRequest } from '../../store/slices/requestsSlice';
import { deductOwnedCredits, addTransaction } from '../../store/slices/walletSlice';
import { updateCredits } from '../../store/slices/authSlice';
import { 
  formatCurrency, 
  generateId,
  creditsToMoney
} from '../../utils';
import { 
  GHANA_REGIONS, 
  CITIES_BY_REGION, 
  PROPERTY_TYPES,
  MIN_REQUEST_DURATION,
  MAX_REQUEST_DURATION
} from '../../constants';
import type { PostRequestForm, Request, Transaction } from '../../types';

const PostRequestPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { ownedCredits } = useAppSelector((state) => state.wallet);

  const [formData, setFormData] = useState<PostRequestForm>({
    title: '',
    description: '',
    location: {
      region: '',
      city: '',
      area: '',
      description: ''
    },
    budget: {
      min: 0,
      max: 0
    },
    propertyType: '',
    hasReward: true,
    reward: 10,
    expiryDays: 14
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.location.region) {
      newErrors.region = 'Region is required';
    }

    if (!formData.location.city) {
      newErrors.city = 'City is required';
    }

    if (!formData.location.area.trim()) {
      newErrors.area = 'Area is required';
    }

    if (!formData.propertyType) {
      newErrors.propertyType = 'Property type is required';
    }

    if (formData.budget.min <= 0) {
      newErrors.budgetMin = 'Minimum budget must be greater than 0';
    }

    if (formData.budget.max <= 0) {
      newErrors.budgetMax = 'Maximum budget must be greater than 0';
    }

    if (formData.budget.min >= formData.budget.max) {
      newErrors.budget = 'Maximum budget must be greater than minimum budget';
    }

    if (formData.hasReward) {
      if (!formData.reward || formData.reward <= 0) {
        newErrors.reward = 'Reward must be greater than 0';
      } else if (formData.reward > ownedCredits) {
        newErrors.reward = `Insufficient credits. You have ${ownedCredits} credits available`;
      }
    }

    if (formData.expiryDays < MIN_REQUEST_DURATION || formData.expiryDays > MAX_REQUEST_DURATION) {
      newErrors.expiryDays = `Duration must be between ${MIN_REQUEST_DURATION} and ${MAX_REQUEST_DURATION} days`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !user) return;
    
    setIsSubmitting(true);

    try {
      const requestId = generateId();
      const expiryDate = new Date();
      expiryDate.setDate(expiryDate.getDate() + formData.expiryDays);

      const newRequest: Request = {
        id: requestId,
        userId: user.id,
        title: formData.title,
        description: formData.description,
        location: formData.location,
        budget: formData.budget,
        propertyType: formData.propertyType,
        reward: formData.hasReward ? formData.reward : undefined,
        hasReward: formData.hasReward,
        status: 'open',
        createdAt: new Date().toISOString(),
        expiryDate: expiryDate.toISOString(),
        submissionCount: 0,
        acceptedSubmissionCount: 0,
        isRewardDistributed: false,
        user
      };

      // Add request to store
      dispatch(addRequest(newRequest));

      // Handle reward escrow
      if (formData.hasReward && formData.reward) {
        // Deduct credits from user's owned credits
        dispatch(deductOwnedCredits(formData.reward));
        dispatch(updateCredits({ 
          owned: ownedCredits - formData.reward, 
          earned: user.earnedCredits 
        }));

        // Add transaction record
        const transaction: Transaction = {
          id: generateId(),
          userId: user.id,
          type: 'escrow_lock',
          amount: formData.reward,
          creditType: 'owned',
          description: `Reward locked for request: ${formData.title}`,
          metadata: {
            requestId: requestId
          },
          createdAt: new Date().toISOString()
        };

        dispatch(addTransaction(transaction));
      }

      // Navigate to the new request
      navigate(`/requests/${requestId}`);
    } catch (error) {
      console.error('Error creating request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableCities = formData.location.region ? CITIES_BY_REGION[formData.location.region] || [] : [];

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

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-secondary-900 dark:text-white">
                Post a Request
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400 mt-2">
                Find your perfect rental by posting what you're looking for
              </p>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-secondary-600 dark:text-secondary-400">
                Available Credits
              </p>
              <p className="text-2xl font-bold text-primary-600">
                {ownedCredits}
              </p>
              <p className="text-xs text-secondary-500 dark:text-secondary-400">
                ≈ {formatCurrency(creditsToMoney(ownedCredits))}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="space-y-8"
        >
          {/* Basic Information */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-white mb-6">
              Basic Information
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Request Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className={`input-field ${errors.title ? 'border-danger-300' : ''}`}
                  placeholder="e.g., 2 Bedroom Apartment in East Legon"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-danger-600">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className={`input-field ${errors.description ? 'border-danger-300' : ''}`}
                  placeholder="Describe what you're looking for in detail..."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-danger-600">{errors.description}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Property Type *
                </label>
                <select
                  required
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className={`input-field ${errors.propertyType ? 'border-danger-300' : ''}`}
                >
                  <option value="">Select property type</option>
                  {PROPERTY_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
                {errors.propertyType && (
                  <p className="mt-1 text-sm text-danger-600">{errors.propertyType}</p>
                )}
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-white mb-6 flex items-center">
              <MapPinIcon className="h-6 w-6 mr-2" />
              Location
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Region *
                </label>
                <select
                  required
                  value={formData.location.region}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    location: { ...formData.location, region: e.target.value, city: '' }
                  })}
                  className={`input-field ${errors.region ? 'border-danger-300' : ''}`}
                >
                  <option value="">Select region</option>
                  {GHANA_REGIONS.map(region => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
                {errors.region && (
                  <p className="mt-1 text-sm text-danger-600">{errors.region}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  City *
                </label>
                <select
                  required
                  value={formData.location.city}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    location: { ...formData.location, city: e.target.value }
                  })}
                  className={`input-field ${errors.city ? 'border-danger-300' : ''}`}
                  disabled={!formData.location.region}
                >
                  <option value="">Select city</option>
                  {availableCities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
                {errors.city && (
                  <p className="mt-1 text-sm text-danger-600">{errors.city}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Specific Area *
                </label>
                <input
                  type="text"
                  required
                  value={formData.location.area}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    location: { ...formData.location, area: e.target.value }
                  })}
                  className={`input-field ${errors.area ? 'border-danger-300' : ''}`}
                  placeholder="e.g., East Legon, Adenta, etc."
                />
                {errors.area && (
                  <p className="mt-1 text-sm text-danger-600">{errors.area}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Additional Location Details
                </label>
                <input
                  type="text"
                  value={formData.location.description}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    location: { ...formData.location, description: e.target.value }
                  })}
                  className="input-field"
                  placeholder="e.g., Near A&C Mall, close to main road"
                />
              </div>
            </div>
          </div>

          {/* Budget */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-white mb-6 flex items-center">
              <CurrencyDollarIcon className="h-6 w-6 mr-2" />
              Budget Range
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Minimum Budget (GHS) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.budget.min || ''}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    budget: { ...formData.budget, min: Number(e.target.value) }
                  })}
                  className={`input-field ${errors.budgetMin ? 'border-danger-300' : ''}`}
                  placeholder="0"
                />
                {errors.budgetMin && (
                  <p className="mt-1 text-sm text-danger-600">{errors.budgetMin}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Maximum Budget (GHS) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={formData.budget.max || ''}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    budget: { ...formData.budget, max: Number(e.target.value) }
                  })}
                  className={`input-field ${errors.budgetMax ? 'border-danger-300' : ''}`}
                  placeholder="0"
                />
                {errors.budgetMax && (
                  <p className="mt-1 text-sm text-danger-600">{errors.budgetMax}</p>
                )}
              </div>
            </div>
            {errors.budget && (
              <p className="mt-2 text-sm text-danger-600">{errors.budget}</p>
            )}
          </div>

          {/* Reward & Duration */}
          <div className="card">
            <h2 className="text-xl font-semibold text-secondary-900 dark:text-white mb-6 flex items-center">
              <GiftIcon className="h-6 w-6 mr-2" />
              Incentives & Duration
            </h2>
            
            <div className="space-y-6">
              {/* Reward Toggle */}
              <div className="bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    id="hasReward"
                    checked={formData.hasReward}
                    onChange={(e) => setFormData({ ...formData, hasReward: e.target.checked })}
                    className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-secondary-300 rounded"
                  />
                  <div className="flex-1">
                    <label htmlFor="hasReward" className="font-medium text-primary-900 dark:text-primary-100">
                      Add a reward to encourage faster responses
                    </label>
                    <p className="text-sm text-primary-700 dark:text-primary-300 mt-1">
                      Requests with rewards are displayed more prominently and get more submissions.
                    </p>
                  </div>
                </div>
              </div>

              {formData.hasReward && (
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Reward Amount (Credits) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required={formData.hasReward}
                      min="1"
                      max={ownedCredits}
                      value={formData.reward || ''}
                      onChange={(e) => setFormData({ ...formData, reward: Number(e.target.value) })}
                      className={`input-field ${errors.reward ? 'border-danger-300' : ''}`}
                      placeholder="0"
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-secondary-500">
                      ≈ {formatCurrency(creditsToMoney(formData.reward || 0))}
                    </div>
                  </div>
                  {errors.reward && (
                    <p className="mt-1 text-sm text-danger-600">{errors.reward}</p>
                  )}
                  <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">
                    Available: {ownedCredits} credits
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Request Duration (Days) *
                </label>
                <input
                  type="number"
                  required
                  min={MIN_REQUEST_DURATION}
                  max={MAX_REQUEST_DURATION}
                  value={formData.expiryDays}
                  onChange={(e) => setFormData({ ...formData, expiryDays: Number(e.target.value) })}
                  className={`input-field ${errors.expiryDays ? 'border-danger-300' : ''}`}
                />
                {errors.expiryDays && (
                  <p className="mt-1 text-sm text-danger-600">{errors.expiryDays}</p>
                )}
                <p className="mt-1 text-xs text-secondary-500 dark:text-secondary-400">
                  Your request will expire after {formData.expiryDays} days from posting
                </p>
              </div>
            </div>
          </div>

          {/* Warning for no reward */}
          {!formData.hasReward && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4"
            >
              <div className="flex items-start space-x-3">
                <ExclamationTriangleIcon className="h-6 w-6 text-warning-600 dark:text-warning-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-warning-800 dark:text-warning-200">
                    Posting without a reward
                  </h3>
                  <p className="text-sm text-warning-700 dark:text-warning-300 mt-1">
                    Your request will still be visible, but it may receive fewer responses since there's no monetary incentive for helpers. Consider adding a small reward to increase engagement.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex items-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Posting...
                </>
              ) : (
                <>
                  <CalendarIcon className="h-5 w-5 mr-2" />
                  Post Request
                </>
              )}
            </button>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

export default PostRequestPage;