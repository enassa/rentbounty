import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FunnelIcon,
  MagnifyingGlassIcon,
  ClockIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  StarIcon,
  EyeIcon,
  ChatBubbleLeftIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { fetchRequestsSuccess, updateFilters, clearFilters } from '../../store/slices/requestsSlice';
import { getDummyRequests } from '../../data/dummyData';
import { 
  formatCurrency, 
  formatRelativeTime, 
  getDaysUntilExpiry, 
  isRequestExpiringSoon,
  getCredibilityColor,
  getCredibilityLabel,
  filterRequests,
  sortRequests
} from '../../utils';
import { 
  GHANA_REGIONS, 
  CITIES_BY_REGION, 
  PROPERTY_TYPES, 
  BUDGET_RANGES 
} from '../../constants';
import type { Request, FilterOptions } from '../../types';

const FeedPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { requests, filters, isLoading } = useAppSelector((state) => state.requests);
  const { user } = useAppSelector((state) => state.auth);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  useEffect(() => {
    // Load dummy data
    const dummyRequests = getDummyRequests();
    dispatch(fetchRequestsSuccess({ requests: dummyRequests }));
  }, [dispatch]);

  // Filter and sort requests
  const filteredRequests = React.useMemo(() => {
    let filtered = filterRequests(requests, filters);
    
    // Apply search term
    if (searchTerm) {
      filtered = filtered.filter(request =>
        request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        request.location.area?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Sort requests (rewards first, then by creation date)
    return sortRequests(filtered, filters.sortBy || 'newest');
  }, [requests, filters, searchTerm]);

  const handleApplyFilters = () => {
    dispatch(updateFilters(localFilters));
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setLocalFilters({});
    dispatch(clearFilters());
    setSearchTerm('');
    setShowFilters(false);
  };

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
        <Link to={`/requests/${request.id}`} className="block">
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
            
            {request.hasReward && (
              <div className="bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-3 py-1 rounded-full text-sm font-medium">
                {request.reward} credits
              </div>
            )}
          </div>

          {/* Description */}
          <p className="text-secondary-600 dark:text-secondary-300 mb-4 line-clamp-2">
            {request.description}
          </p>

          {/* Property Type and Budget */}
          <div className="flex items-center space-x-4 mb-4">
            <span className="bg-secondary-100 dark:bg-secondary-700 text-secondary-700 dark:text-secondary-300 px-2 py-1 rounded-md text-sm">
              {request.propertyType}
            </span>
            <span className="text-sm text-secondary-500 dark:text-secondary-400">
              Budget: {formatCurrency(request.budget.min)} - {formatCurrency(request.budget.max)}
            </span>
          </div>

          {/* Poster Info */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {request.user?.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-900 dark:text-white">
                  {request.user?.name}
                </p>
                <div className="flex items-center space-x-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getCredibilityColor(request.user?.credibilityScore || 50)}`}>
                    {getCredibilityLabel(request.user?.credibilityScore || 50)}
                  </span>
                  <span className="text-xs text-secondary-500 dark:text-secondary-400">
                    {request.user?.credibilityScore}/100
                  </span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-sm text-secondary-500 dark:text-secondary-400">
                {formatRelativeTime(request.createdAt)}
              </p>
            </div>
          </div>

          {/* Stats and Expiry */}
          <div className="flex items-center justify-between pt-4 border-t border-secondary-200 dark:border-secondary-700">
            <div className="flex items-center space-x-4">
              <div className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                <EyeIcon className="h-4 w-4 mr-1" />
                {request.submissionCount} submissions
              </div>
              <div className="flex items-center text-sm text-secondary-600 dark:text-secondary-400">
                <CheckBadgeIcon className="h-4 w-4 mr-1" />
                {request.acceptedSubmissionCount} accepted
              </div>
            </div>
            
            <div className="flex items-center">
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
                    ? 'Expires today' 
                    : `${daysLeft} days left`
                }
              </span>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                Property Requests Feed
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400 mt-1">
                {filteredRequests.length} requests found
              </p>
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary flex items-center"
            >
              <FunnelIcon className="h-5 w-5 mr-2" />
              Filters
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
            <input
              type="text"
              placeholder="Search requests by title, location, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* Has Reward Filter */}
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Reward Status
                  </label>
                  <select
                    value={localFilters.hasReward === undefined ? '' : localFilters.hasReward.toString()}
                    onChange={(e) => setLocalFilters({
                      ...localFilters,
                      hasReward: e.target.value === '' ? undefined : e.target.value === 'true'
                    })}
                    className="input-field"
                  >
                    <option value="">All Requests</option>
                    <option value="true">With Reward</option>
                    <option value="false">No Reward</option>
                  </select>
                </div>

                {/* Region Filter */}
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Region
                  </label>
                  <select
                    value={localFilters.region || ''}
                    onChange={(e) => setLocalFilters({
                      ...localFilters,
                      region: e.target.value || undefined,
                      city: undefined // Reset city when region changes
                    })}
                    className="input-field"
                  >
                    <option value="">All Regions</option>
                    {GHANA_REGIONS.map(region => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>

                {/* City Filter */}
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    City
                  </label>
                  <select
                    value={localFilters.city || ''}
                    onChange={(e) => setLocalFilters({
                      ...localFilters,
                      city: e.target.value || undefined
                    })}
                    className="input-field"
                    disabled={!localFilters.region}
                  >
                    <option value="">All Cities</option>
                    {localFilters.region && CITIES_BY_REGION[localFilters.region]?.map(city => (
                      <option key={city} value={city}>{city}</option>
                    ))}
                  </select>
                </div>

                {/* Property Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Property Type
                  </label>
                  <select
                    value={localFilters.propertyType || ''}
                    onChange={(e) => setLocalFilters({
                      ...localFilters,
                      propertyType: e.target.value || undefined
                    })}
                    className="input-field"
                  >
                    <option value="">All Types</option>
                    {PROPERTY_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Sort Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Sort By
                  </label>
                  <select
                    value={localFilters.sortBy || 'newest'}
                    onChange={(e) => setLocalFilters({
                      ...localFilters,
                      sortBy: e.target.value as any
                    })}
                    className="input-field"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="reward_high">Highest Reward</option>
                    <option value="reward_low">Lowest Reward</option>
                    <option value="expiry_soon">Expiring Soon</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={handleApplyFilters}
                  className="btn-primary"
                >
                  Apply Filters
                </button>
                <button
                  onClick={handleClearFilters}
                  className="btn-secondary"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Requests Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
            <ChatBubbleLeftIcon className="h-24 w-24 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-secondary-900 dark:text-white mb-2">
              No requests found
            </h3>
            <p className="text-secondary-600 dark:text-secondary-400 mb-8">
              {searchTerm || Object.keys(filters).length > 0
                ? 'Try adjusting your search or filters'
                : 'Be the first to post a request!'
              }
            </p>
            <Link to="/post-request" className="btn-primary">
              Post Your Request
            </Link>
          </motion.div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            <AnimatePresence>
              {filteredRequests.map((request) => (
                <RequestCard key={request.id} request={request} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default FeedPage;