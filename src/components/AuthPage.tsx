import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { useAppDispatch } from '../hooks/redux';
import { loginSuccess } from '../store/slices/authSlice';
import { generateId } from '../utils';
import { USER_ROLES, INITIAL_CREDIBILITY_SCORE } from '../constants';
import type { User } from '../types';

const AuthPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
  });

  // Get the redirect path from location state or default to feed
  const redirectPath = (location.state as any)?.from?.pathname || '/feed';

  // Demo users for quick login
  const demoUsers = [
    {
      id: 'client_demo',
      email: 'client@demo.com',
      name: 'John Client',
      phone: '+233241234567',
      role: USER_ROLES.CLIENT,
      credibilityScore: 75,
      ownedCredits: 100,
      earnedCredits: 50,
      kycStatus: 'verified' as const,
      joinDate: '2024-01-15T08:00:00Z',
    },
    {
      id: 'admin_demo',
      email: 'admin@demo.com',
      name: 'Jane Admin',
      phone: '+233241234568',
      role: USER_ROLES.SUPER_ADMIN,
      credibilityScore: 100,
      ownedCredits: 500,
      earnedCredits: 200,
      kycStatus: 'verified' as const,
      joinDate: '2024-01-01T08:00:00Z',
    },
    {
      id: 'kyc_demo',
      email: 'kyc@demo.com',
      name: 'Bob KYC Admin',
      phone: '+233241234569',
      role: USER_ROLES.KYC_ADMIN,
      credibilityScore: 95,
      ownedCredits: 200,
      earnedCredits: 150,
      kycStatus: 'verified' as const,
      joinDate: '2024-01-01T08:00:00Z',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLogin) {
      // Simple demo login - in real app, this would validate credentials
      const demoUser = demoUsers.find(u => u.email === formData.email);
      if (demoUser) {
        dispatch(loginSuccess(demoUser));
        localStorage.setItem('rentscout_user', JSON.stringify(demoUser));
        navigate(redirectPath, { replace: true });
      } else {
        alert('Demo users: client@demo.com, admin@demo.com, kyc@demo.com');
      }
    } else {
      // Register new user
      const newUser: User = {
        id: generateId(),
        email: formData.email,
        name: formData.name,
        phone: formData.phone,
        role: USER_ROLES.CLIENT,
        credibilityScore: INITIAL_CREDIBILITY_SCORE,
        ownedCredits: 0,
        earnedCredits: 0,
        kycStatus: 'pending',
        joinDate: new Date().toISOString(),
      };
      
      dispatch(loginSuccess(newUser));
      localStorage.setItem('rentscout_user', JSON.stringify(newUser));
      navigate(redirectPath, { replace: true });
    }
  };

  const handleDemoLogin = (user: typeof demoUsers[0]) => {
    dispatch(loginSuccess(user));
    localStorage.setItem('rentscout_user', JSON.stringify(user));
    navigate(redirectPath, { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 dark:from-secondary-900 dark:to-secondary-800 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2 }}
            className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
          >
            <span className="text-white font-bold text-3xl">R</span>
          </motion.div>
          <h1 className="text-3xl font-bold text-secondary-900 dark:text-white mb-2">
            Welcome to RentScout
          </h1>
          <p className="text-secondary-600 dark:text-secondary-300">
            Find your perfect rental property
          </p>
        </div>

        {/* Auth Form */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-secondary-800 rounded-2xl shadow-xl p-8"
        >
          <div className="flex bg-secondary-100 dark:bg-secondary-700 rounded-lg p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
                isLogin 
                  ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' 
                  : 'text-secondary-600 dark:text-secondary-300'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors duration-200 ${
                !isLogin 
                  ? 'bg-white dark:bg-secondary-600 text-secondary-900 dark:text-white shadow-sm' 
                  : 'text-secondary-600 dark:text-secondary-300'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="Enter your full name"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input-field"
                placeholder="Enter your email"
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                  placeholder="+233 24 123 4567"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-secondary-700 dark:text-secondary-300 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field pr-10"
                  placeholder="Enter your password"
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

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full btn-primary py-3 text-lg font-semibold shadow-lg"
            >
              {isLogin ? 'Sign In' : 'Create Account'}
            </motion.button>
          </form>

          {/* Demo Login Buttons */}
          <div className="mt-6 pt-6 border-t border-secondary-200 dark:border-secondary-600">
            <p className="text-sm text-secondary-600 dark:text-secondary-400 text-center mb-4">
              Quick Demo Access:
            </p>
            <div className="space-y-2">
              {demoUsers.map((user) => (
                <motion.button
                  key={user.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleDemoLogin(user)}
                  className="w-full btn-secondary py-2 text-sm"
                >
                  Login as {user.name} ({user.role})
                </motion.button>
              ))}
            </div>
          </div>

          {isLogin && (
            <div className="mt-4 text-center">
              <a href="#" className="text-sm text-primary-600 hover:text-primary-700">
                Forgot your password?
              </a>
            </div>
          )}
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center"
        >
          <div className="grid grid-cols-3 gap-4 text-xs text-secondary-600 dark:text-secondary-400">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center mb-2">
                <span className="text-primary-600 font-bold">🏠</span>
              </div>
              <span>Find Rentals</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-success-100 dark:bg-success-900/30 rounded-full flex items-center justify-center mb-2">
                <span className="text-success-600 font-bold">💰</span>
              </div>
              <span>Earn Credits</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 bg-warning-100 dark:bg-warning-900/30 rounded-full flex items-center justify-center mb-2">
                <span className="text-warning-600 font-bold">⭐</span>
              </div>
              <span>Build Trust</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AuthPage;