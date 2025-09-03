// API Configuration
export const API_BASE_URL = 'http://localhost:3001/api';

// Credit System Constants
export const CREDIT_TO_MONEY_CONVERSION = 0.5; // 1 credit = 0.5 cedis
export const MINI_REWARD_CREDITS = 1; // Credits earned on submission acceptance
export const WITHDRAWAL_THRESHOLD = 50; // Minimum cedis to request withdrawal

// Request Duration Limits (in days)
export const MIN_REQUEST_DURATION = 7;
export const MAX_REQUEST_DURATION = 30;
export const GRACE_PERIOD_DAYS = 3; // Grace period after expiry for manual allocation

// Escrow and Penalty Rates
export const CANCELLATION_REFUND_RATE = 0.5; // 50% refund on cancellation
export const EXPIRY_REFUND_RATE = 0.7; // 70% refund on expiry
export const PLATFORM_FEE_RATE = 0.05; // 5% platform fee on withdrawals

// Credibility System
export const INITIAL_CREDIBILITY_SCORE = 50;
export const MAX_CREDIBILITY_SCORE = 100;
export const MIN_CREDIBILITY_SCORE = 0;
export const CREDIBILITY_INCREASE_ON_ACCEPTANCE = 2;
export const CREDIBILITY_INCREASE_ON_REWARD = 5;
export const CREDIBILITY_DECREASE_ON_FRAUD = 10;

// Pagination
export const ITEMS_PER_PAGE = 10;
export const FEED_ITEMS_PER_PAGE = 20;

// User Roles
export const USER_ROLES = {
  CLIENT: 'client',
  SUPER_ADMIN: 'superAdmin',
  KYC_ADMIN: 'kycAdmin'
} as const;

// Request Status
export const REQUEST_STATUS = {
  OPEN: 'open',
  EXPIRED: 'expired',
  GRACE: 'grace',
  CLOSED: 'closed'
} as const;

// Submission Status
export const SUBMISSION_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected'
} as const;

// Credit Types
export const CREDIT_TYPES = {
  OWNED: 'owned',
  EARNED: 'earned'
} as const;

// Transaction Types
export const TRANSACTION_TYPES = {
  PURCHASE: 'purchase',
  ESCROW_LOCK: 'escrow_lock',
  REWARD_EARN: 'reward_earn',
  MINI_REWARD: 'mini_reward',
  REFUND: 'refund',
  WITHDRAWAL: 'withdrawal',
  PENALTY: 'penalty'
} as const;

// Withdrawal Status
export const WITHDRAWAL_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PARTIALLY_APPROVED: 'partially_approved'
} as const;

// KYC Status
export const KYC_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected'
} as const;

// Ghana Regions for Location Selection
export const GHANA_REGIONS = [
  'Greater Accra',
  'Ashanti',
  'Western',
  'Central',
  'Volta',
  'Eastern',
  'Northern',
  'Upper East',
  'Upper West',
  'Brong Ahafo',
  'Western North',
  'Ahafo',
  'Bono East',
  'North East',
  'Savannah',
  'Oti'
];

// Cities by Region (sample for Greater Accra)
export const CITIES_BY_REGION = {
  'Greater Accra': [
    'Accra',
    'Tema',
    'Kasoa',
    'Madina',
    'Adenta',
    'Ga East',
    'Ga West',
    'Ga South',
    'Ga Central',
    'Ledzokuku-Krowor'
  ],
  'Ashanti': [
    'Kumasi',
    'Obuasi',
    'Ejisu',
    'Bekwai',
    'Mampong'
  ]
  // Add more cities as needed
};

// Budget Ranges
export const BUDGET_RANGES = [
  { label: 'Below GHS 500', min: 0, max: 500 },
  { label: 'GHS 500 - 1000', min: 500, max: 1000 },
  { label: 'GHS 1000 - 2000', min: 1000, max: 2000 },
  { label: 'GHS 2000 - 5000', min: 2000, max: 5000 },
  { label: 'GHS 5000 - 10000', min: 5000, max: 10000 },
  { label: 'Above GHS 10000', min: 10000, max: Infinity }
];

// Property Types
export const PROPERTY_TYPES = [
  'Single Room',
  'Chamber & Hall',
  '1 Bedroom',
  '2 Bedroom',
  '3 Bedroom',
  '4+ Bedroom',
  'Studio',
  'Shared Room',
  'Hostel',
  'Commercial Space'
];