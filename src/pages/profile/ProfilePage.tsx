import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  UserIcon,
  StarIcon,
  ShieldCheckIcon,
  CalendarIcon,
  PhoneIcon,
  EnvelopeIcon,
  IdentificationIcon,
  DocumentTextIcon,
  ClockIcon,
  CheckBadgeIcon,
  XCircleIcon,
  CameraIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';
import { useAppSelector, useAppDispatch } from '../../hooks/redux';
import { updateUser } from '../../store/slices/authSlice';
import {
  formatRelativeTime,
  getCredibilityColor,
  getCredibilityLabel,
  validateEmail,
  validatePhone,
  formatPhoneNumber
} from '../../utils';
import { KYC_STATUS } from '../../constants';

const ProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  
  const [activeTab, setActiveTab] = useState<'profile' | 'kyc' | 'security'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [kycData, setKycData] = useState({
    nationalId: user?.kycDocuments?.nationalId || '',
    documentUrl: user?.kycDocuments?.documentUrl || ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateProfileForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = () => {
    if (!validateProfileForm() || !user) return;

    const updatedUser = {
      ...user,
      name: formData.name,
      email: formData.email,
      phone: formatPhoneNumber(formData.phone)
    };

    dispatch(updateUser(updatedUser));
    setIsEditing(false);
    
    // Update localStorage
    localStorage.setItem('rentscout_user', JSON.stringify(updatedUser));
  };

  const handleKycSubmit = () => {
    if (!user || !kycData.nationalId) return;

    const updatedUser = {
      ...user,
      kycStatus: 'pending' as const,
      kycDocuments: {
        nationalId: kycData.nationalId,
        documentUrl: kycData.documentUrl
      }
    };

    dispatch(updateUser(updatedUser));
    localStorage.setItem('rentscout_user', JSON.stringify(updatedUser));
  };

  const getKycStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-success-600 bg-success-50 dark:bg-success-900/30';
      case 'rejected':
        return 'text-danger-600 bg-danger-50 dark:bg-danger-900/30';
      default:
        return 'text-warning-600 bg-warning-50 dark:bg-warning-900/30';
    }
  };

  const getKycStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckBadgeIcon className="h-5 w-5" />;
      case 'rejected':
        return <XCircleIcon className="h-5 w-5" />;
      default:
        return <ClockIcon className="h-5 w-5" />;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900 flex items-center justify-center">
        <div className="text-center">
          <UserIcon className="h-24 w-24 text-secondary-300 dark:text-secondary-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-secondary-900 dark:text-white">
            User not found
          </h2>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-50 dark:bg-secondary-900">
      {/* Header */}
      <div className="bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center space-x-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-20 h-20 bg-primary-600 rounded-full flex items-center justify-center">
                <span className="text-white text-2xl font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <button className="absolute bottom-0 right-0 p-1 bg-white dark:bg-secondary-700 rounded-full shadow-md hover:shadow-lg transition-shadow duration-200">
                <CameraIcon className="h-4 w-4 text-secondary-600 dark:text-secondary-300" />
              </button>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-secondary-900 dark:text-white">
                {user.name}
              </h1>
              <p className="text-secondary-600 dark:text-secondary-400">
                {user.email}
              </p>
              <div className="flex items-center space-x-4 mt-2">
                <div className="flex items-center space-x-2">
                  <StarIcon className="h-5 w-5 text-warning-500" />
                  <span className={`px-2 py-1 rounded-full text-sm font-medium ${getCredibilityColor(user.credibilityScore)}`}>
                    {getCredibilityLabel(user.credibilityScore)}
                  </span>
                  <span className="text-sm text-secondary-500 dark:text-secondary-400">
                    {user.credibilityScore}/100
                  </span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <ShieldCheckIcon className="h-5 w-5 text-secondary-500" />
                  <span className={`px-2 py-1 rounded-full text-sm font-medium flex items-center ${getKycStatusColor(user.kycStatus)}`}>
                    {getKycStatusIcon(user.kycStatus)}
                    <span className="ml-1">{user.kycStatus}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="text-right">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-secondary-600 dark:text-secondary-400">Store Credits</p>
                  <p className="text-lg font-semibold text-primary-600">{user.ownedCredits}</p>
                </div>
                <div>
                  <p className="text-sm text-secondary-600 dark:text-secondary-400">Earned Credits</p>
                  <p className="text-lg font-semibold text-success-600">{user.earnedCredits}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1 mt-6">
            {[
              { id: 'profile', label: 'Profile', icon: UserIcon },
              { id: 'kyc', label: 'KYC Verification', icon: IdentificationIcon },
              { id: 'security', label: 'Security', icon: ShieldCheckIcon }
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'profile' && (
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-secondary-900 dark:text-white">
                  Basic Information
                </h3>
                <button
                  onClick={() => {
                    if (isEditing) {
                      setIsEditing(false);
                      setFormData({
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                      });
                      setErrors({});
                    } else {
                      setIsEditing(true);
                    }
                  }}
                  className={isEditing ? 'btn-secondary' : 'btn-primary'}
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Full Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`input-field ${errors.name ? 'border-danger-300' : ''}`}
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <UserIcon className="h-5 w-5 text-secondary-400" />
                      <span className="text-secondary-900 dark:text-white">{user.name}</span>
                    </div>
                  )}
                  {errors.name && (
                    <p className="mt-1 text-sm text-danger-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Email Address
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className={`input-field ${errors.email ? 'border-danger-300' : ''}`}
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <EnvelopeIcon className="h-5 w-5 text-secondary-400" />
                      <span className="text-secondary-900 dark:text-white">{user.email}</span>
                    </div>
                  )}
                  {errors.email && (
                    <p className="mt-1 text-sm text-danger-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Phone Number
                  </label>
                  {isEditing ? (
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className={`input-field ${errors.phone ? 'border-danger-300' : ''}`}
                    />
                  ) : (
                    <div className="flex items-center space-x-2">
                      <PhoneIcon className="h-5 w-5 text-secondary-400" />
                      <span className="text-secondary-900 dark:text-white">{user.phone}</span>
                    </div>
                  )}
                  {errors.phone && (
                    <p className="mt-1 text-sm text-danger-600">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Role
                  </label>
                  <div className="flex items-center space-x-2">
                    <ShieldCheckIcon className="h-5 w-5 text-secondary-400" />
                    <span className="text-secondary-900 dark:text-white capitalize">{user.role}</span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Member Since
                  </label>
                  <div className="flex items-center space-x-2">
                    <CalendarIcon className="h-5 w-5 text-secondary-400" />
                    <span className="text-secondary-900 dark:text-white">
                      {formatRelativeTime(user.joinDate)}
                    </span>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end space-x-4 mt-6 pt-6 border-t border-secondary-200 dark:border-secondary-700">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: user.name,
                        email: user.email,
                        phone: user.phone,
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: ''
                      });
                      setErrors({});
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProfile}
                    className="btn-primary"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </div>

            {/* Credibility Score */}
            <div className="card">
              <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-6">
                Credibility Score
              </h3>
              
              <div className="flex items-center space-x-6">
                <div className="flex-shrink-0">
                  <div className="relative w-24 h-24">
                    <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                      <path
                        d="m18,2.0845 a 15.9155,15.9155 0 0,1 0,31.831 a 15.9155,15.9155 0 0,1 0,-31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray={`${user.credibilityScore}, 100`}
                        className="text-primary-600"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-secondary-900 dark:text-white">
                        {user.credibilityScore}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex-1">
                  <h4 className="font-medium text-secondary-900 dark:text-white mb-2">
                    {getCredibilityLabel(user.credibilityScore)}
                  </h4>
                  <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-4">
                    Your credibility score affects how your submissions are ranked and your share in automatic reward distributions.
                  </p>
                  
                  <div className="space-y-2">
                    <h5 className="font-medium text-secondary-700 dark:text-secondary-300">
                      How to improve your score:
                    </h5>
                    <ul className="text-sm text-secondary-600 dark:text-secondary-400 space-y-1">
                      <li>• Submit helpful and accurate property options</li>
                      <li>• Get your submissions accepted by request posters</li>
                      <li>• Receive reward allocations for quality submissions</li>
                      <li>• Maintain a good track record with no fraudulent activities</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'kyc' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-6">
              Identity Verification (KYC)
            </h3>

            <div className="mb-6">
              <div className={`p-4 rounded-lg border ${
                user.kycStatus === 'verified'
                  ? 'bg-success-50 border-success-200 dark:bg-success-900/20 dark:border-success-800'
                  : user.kycStatus === 'rejected'
                    ? 'bg-danger-50 border-danger-200 dark:bg-danger-900/20 dark:border-danger-800'
                    : 'bg-warning-50 border-warning-200 dark:bg-warning-900/20 dark:border-warning-800'
              }`}>
                <div className="flex items-center space-x-3">
                  {getKycStatusIcon(user.kycStatus)}
                  <div>
                    <h4 className="font-medium">
                      KYC Status: {user.kycStatus.charAt(0).toUpperCase() + user.kycStatus.slice(1)}
                    </h4>
                    <p className="text-sm mt-1">
                      {user.kycStatus === 'verified' && 'Your identity has been verified. You can now withdraw your earned credits.'}
                      {user.kycStatus === 'pending' && 'Your documents are being reviewed. This usually takes 1-2 business days.'}
                      {user.kycStatus === 'rejected' && 'Your documents were rejected. Please upload valid documents and try again.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {user.kycStatus !== 'verified' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    National ID Number
                  </label>
                  <input
                    type="text"
                    value={kycData.nationalId}
                    onChange={(e) => setKycData({ ...kycData, nationalId: e.target.value })}
                    className="input-field"
                    placeholder="GHA-123456789-0"
                  />
                  <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-1">
                    Enter your Ghana Card or Voter ID number
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                    Upload Document
                  </label>
                  <div className="border-2 border-dashed border-secondary-300 dark:border-secondary-600 rounded-lg p-6 text-center">
                    <DocumentTextIcon className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                    <p className="text-sm text-secondary-600 dark:text-secondary-400 mb-2">
                      Upload a clear photo of your National ID
                    </p>
                    <button className="btn-secondary">
                      Choose File
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleKycSubmit}
                    disabled={!kycData.nationalId}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Submit for Verification
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'security' && (
          <div className="card">
            <h3 className="text-lg font-semibold text-secondary-900 dark:text-white mb-6">
              Security Settings
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.currentPassword}
                    onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                    className="input-field pr-10"
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-secondary-500 hover:text-secondary-700"
                  >
                    {showPassword ? (
                      <EyeSlashIcon className="h-5 w-5" />
                    ) : (
                      <EyeIcon className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  New Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.newPassword}
                  onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                  className="input-field"
                  placeholder="Enter new password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="input-field"
                  placeholder="Confirm new password"
                />
              </div>

              <div className="flex justify-end">
                <button className="btn-primary">
                  Update Password
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;