import { differenceInDays, format, formatDistanceToNow, parseISO } from 'date-fns';
import { CREDIT_TO_MONEY_CONVERSION } from '../constants';
import type { User, Request, Submission } from '../types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatCredits = (credits: number): string => {
  return `${credits.toLocaleString()} credits`;
};

export const creditsToMoney = (credits: number): number => {
  return credits * CREDIT_TO_MONEY_CONVERSION;
};

export const moneyToCredits = (money: number): number => {
  return Math.floor(money / CREDIT_TO_MONEY_CONVERSION);
};

export const formatDate = (dateString: string): string => {
  return format(parseISO(dateString), 'MMM dd, yyyy');
};

export const formatDateTime = (dateString: string): string => {
  return format(parseISO(dateString), 'MMM dd, yyyy HH:mm');
};

export const formatRelativeTime = (dateString: string): string => {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true });
};

export const getDaysUntilExpiry = (expiryDate: string): number => {
  return differenceInDays(parseISO(expiryDate), new Date());
};

export const isRequestExpired = (expiryDate: string): boolean => {
  return getDaysUntilExpiry(expiryDate) < 0;
};

export const isRequestExpiringSoon = (expiryDate: string, threshold: number = 3): boolean => {
  const days = getDaysUntilExpiry(expiryDate);
  return days >= 0 && days <= threshold;
};

export const getRequestStatusColor = (status: string): string => {
  switch (status) {
    case 'open':
      return 'text-success-600 bg-success-50';
    case 'expired':
      return 'text-warning-600 bg-warning-50';
    case 'grace':
      return 'text-warning-600 bg-warning-50';
    case 'closed':
      return 'text-secondary-600 bg-secondary-50';
    default:
      return 'text-secondary-600 bg-secondary-50';
  }
};

export const getSubmissionStatusColor = (status: string): string => {
  switch (status) {
    case 'pending':
      return 'text-warning-600 bg-warning-50';
    case 'accepted':
      return 'text-success-600 bg-success-50';
    case 'rejected':
      return 'text-danger-600 bg-danger-50';
    default:
      return 'text-secondary-600 bg-secondary-50';
  }
};

export const getCredibilityColor = (score: number): string => {
  if (score >= 80) return 'text-success-600 bg-success-50';
  if (score >= 60) return 'text-primary-600 bg-primary-50';
  if (score >= 40) return 'text-warning-600 bg-warning-50';
  return 'text-danger-600 bg-danger-50';
};

export const getCredibilityLabel = (score: number): string => {
  if (score >= 90) return 'Excellent';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Average';
  if (score >= 40) return 'Below Average';
  return 'Poor';
};

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

export const calculateAutoDistribution = (
  acceptedSubmissions: Submission[],
  totalReward: number
): { submissionId: string; amount: number; credibilityScore: number }[] => {
  const submissions = acceptedSubmissions.filter(s => s.user);
  
  if (submissions.length === 0) return [];
  
  // Calculate total credibility weight
  const totalCredibilityWeight = submissions.reduce((sum, submission) => {
    return sum + (submission.user?.credibilityScore || 50);
  }, 0);
  
  // Distribute rewards based on credibility scores
  return submissions.map(submission => {
    const credibilityScore = submission.user?.credibilityScore || 50;
    const proportion = credibilityScore / totalCredibilityWeight;
    const amount = Math.floor(totalReward * proportion);
    
    return {
      submissionId: submission.id,
      amount,
      credibilityScore,
    };
  });
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^[\+]?[0-9]{10,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const formatPhoneNumber = (phone: string): string => {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.startsWith('233')) {
    return `+${cleaned}`;
  } else if (cleaned.startsWith('0')) {
    return `+233${cleaned.substring(1)}`;
  } else if (cleaned.length === 9) {
    return `+233${cleaned}`;
  }
  
  return phone;
};

export const sortByCredibility = (items: (Submission & { user?: User })[]): (Submission & { user?: User })[] => {
  return [...items].sort((a, b) => {
    const aCredibility = a.user?.credibilityScore || 0;
    const bCredibility = b.user?.credibilityScore || 0;
    return bCredibility - aCredibility;
  });
};

export const filterRequests = (requests: Request[], filters: any): Request[] => {
  return requests.filter(request => {
    if (filters.hasReward !== undefined && request.hasReward !== filters.hasReward) {
      return false;
    }
    
    if (filters.region && request.location.region !== filters.region) {
      return false;
    }
    
    if (filters.city && request.location.city !== filters.city) {
      return false;
    }
    
    if (filters.propertyType && request.propertyType !== filters.propertyType) {
      return false;
    }
    
    if (filters.budgetMin && request.budget.max < filters.budgetMin) {
      return false;
    }
    
    if (filters.budgetMax && request.budget.min > filters.budgetMax) {
      return false;
    }
    
    return true;
  });
};

export const sortRequests = (requests: Request[], sortBy: string): Request[] => {
  const sorted = [...requests];
  
  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    case 'oldest':
      return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    case 'reward_high':
      return sorted.sort((a, b) => (b.reward || 0) - (a.reward || 0));
    case 'reward_low':
      return sorted.sort((a, b) => (a.reward || 0) - (b.reward || 0));
    case 'expiry_soon':
      return sorted.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
    default:
      return sorted;
  }
};