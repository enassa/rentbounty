export type UserRole = 'client' | 'superAdmin' | 'kycAdmin';
export type RequestStatus = 'open' | 'expired' | 'grace' | 'closed';
export type SubmissionStatus = 'pending' | 'accepted' | 'rejected';
export type CreditType = 'owned' | 'earned';
export type TransactionType = 'purchase' | 'escrow_lock' | 'reward_earn' | 'mini_reward' | 'refund' | 'withdrawal' | 'penalty';
export type WithdrawalStatus = 'pending' | 'approved' | 'rejected' | 'partially_approved';
export type KYCStatus = 'pending' | 'verified' | 'rejected';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  credibilityScore: number;
  ownedCredits: number;
  earnedCredits: number;
  kycStatus: KYCStatus;
  kycDocuments?: {
    nationalId?: string;
    documentUrl?: string;
  };
  joinDate: string;
  avatar?: string;
  isOnline?: boolean;
}

export interface Location {
  region: string;
  city: string;
  area?: string;
  description?: string;
}

export interface Request {
  id: string;
  userId: string;
  title: string;
  description: string;
  location: Location;
  budget: {
    min: number;
    max: number;
  };
  propertyType: string;
  reward?: number;
  hasReward: boolean;
  status: RequestStatus;
  createdAt: string;
  expiryDate: string;
  submissionCount: number;
  acceptedSubmissionCount: number;
  isRewardDistributed: boolean;
  user?: User; // Populated user info
}

export interface Submission {
  id: string;
  requestId: string;
  userId: string;
  title: string;
  description: string;
  location: Location;
  rent: number;
  deposit?: number;
  features: string[];
  images?: string[];
  contactInfo: {
    phone: string;
    whatsapp?: string;
    email?: string;
  };
  status: SubmissionStatus;
  createdAt: string;
  rewardReceived?: number;
  user?: User; // Populated user info
  request?: Request; // Populated request info
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  creditType: CreditType;
  description: string;
  metadata?: {
    requestId?: string;
    submissionId?: string;
    withdrawalId?: string;
    transactionRef?: string;
    paymentProvider?: string;
    [key: string]: any;
  };
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  amount: number;
  requestedAmount: number; // Original requested amount
  approvedAmount?: number; // Amount approved by KYC
  status: WithdrawalStatus;
  paymentMethod: 'momo' | 'bank';
  paymentDetails: {
    accountNumber: string;
    accountName: string;
    bankName?: string;
    momoProvider?: string;
  };
  rejectionReason?: string;
  processedBy?: string; // KYC admin ID
  createdAt: string;
  processedAt?: string;
}

export interface RewardAllocation {
  submissionId: string;
  userId: string;
  amount: number;
  credibilityScore: number;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'submission_accepted' | 'reward_received' | 'request_expired' | 'withdrawal_approved' | 'withdrawal_rejected';
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  metadata?: {
    requestId?: string;
    submissionId?: string;
    amount?: number;
  };
}

export interface FilterOptions {
  hasReward?: boolean;
  region?: string;
  city?: string;
  budgetMin?: number;
  budgetMax?: number;
  propertyType?: string;
  sortBy?: 'newest' | 'oldest' | 'reward_high' | 'reward_low' | 'expiry_soon';
  credibilityMin?: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: PaginationInfo;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface RequestsState {
  requests: Request[];
  myRequests: Request[];
  currentRequest: Request | null;
  filters: FilterOptions;
  pagination: PaginationInfo;
  isLoading: boolean;
  error: string | null;
}

export interface SubmissionsState {
  submissions: Submission[];
  mySubmissions: Submission[];
  currentSubmission: Submission | null;
  isLoading: boolean;
  error: string | null;
}

export interface WalletState {
  ownedCredits: number;
  earnedCredits: number;
  transactions: Transaction[];
  withdrawalRequests: WithdrawalRequest[];
  isLoading: boolean;
  error: string | null;
}

export interface AdminState {
  users: User[];
  flaggedSubmissions: Submission[];
  withdrawalRequests: WithdrawalRequest[];
  systemStats: {
    totalUsers: number;
    totalRequests: number;
    totalSubmissions: number;
    totalCreditsInCirculation: number;
    totalWithdrawals: number;
  };
  isLoading: boolean;
  error: string | null;
}

export interface AppState {
  auth: AuthState;
  requests: RequestsState;
  submissions: SubmissionsState;
  wallet: WalletState;
  admin: AdminState;
}

// Form types
export interface PostRequestForm {
  title: string;
  description: string;
  location: {
    region: string;
    city: string;
    area: string;
    description: string;
  };
  budget: {
    min: number;
    max: number;
  };
  propertyType: string;
  hasReward: boolean;
  reward?: number;
  expiryDays: number;
}

export interface SubmissionForm {
  title: string;
  description: string;
  location: {
    region: string;
    city: string;
    area: string;
    description: string;
  };
  rent: number;
  deposit?: number;
  features: string[];
  contactInfo: {
    phone: string;
    whatsapp?: string;
    email?: string;
  };
}

export interface WithdrawalForm {
  amount: number;
  paymentMethod: 'momo' | 'bank';
  paymentDetails: {
    accountNumber: string;
    accountName: string;
    bankName?: string;
    momoProvider?: string;
  };
}