import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AdminState, User, Submission, WithdrawalRequest } from '../../types';

const initialState: AdminState = {
  users: [],
  flaggedSubmissions: [],
  withdrawalRequests: [],
  systemStats: {
    totalUsers: 0,
    totalRequests: 0,
    totalSubmissions: 0,
    totalCreditsInCirculation: 0,
    totalWithdrawals: 0,
  },
  isLoading: false,
  error: null,
};

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {
    fetchAdminDataStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchAdminDataSuccess: (state, action: PayloadAction<{
      users: User[];
      flaggedSubmissions: Submission[];
      withdrawalRequests: WithdrawalRequest[];
      systemStats: typeof initialState.systemStats;
    }>) => {
      state.isLoading = false;
      state.users = action.payload.users;
      state.flaggedSubmissions = action.payload.flaggedSubmissions;
      state.withdrawalRequests = action.payload.withdrawalRequests;
      state.systemStats = action.payload.systemStats;
    },
    fetchAdminDataFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateUser: (state, action: PayloadAction<User>) => {
      const index = state.users.findIndex(u => u.id === action.payload.id);
      if (index !== -1) {
        state.users[index] = action.payload;
      }
    },
    updateUserCredibility: (state, action: PayloadAction<{ userId: string; credibilityScore: number }>) => {
      const user = state.users.find(u => u.id === action.payload.userId);
      if (user) {
        user.credibilityScore = Math.max(0, Math.min(100, action.payload.credibilityScore));
      }
    },
    updateUserKYCStatus: (state, action: PayloadAction<{ userId: string; kycStatus: 'pending' | 'verified' | 'rejected' }>) => {
      const user = state.users.find(u => u.id === action.payload.userId);
      if (user) {
        user.kycStatus = action.payload.kycStatus;
      }
    },
    addFlaggedSubmission: (state, action: PayloadAction<Submission>) => {
      state.flaggedSubmissions.unshift(action.payload);
    },
    removeFlaggedSubmission: (state, action: PayloadAction<string>) => {
      state.flaggedSubmissions = state.flaggedSubmissions.filter(s => s.id !== action.payload);
    },
    updateWithdrawalRequest: (state, action: PayloadAction<WithdrawalRequest>) => {
      const index = state.withdrawalRequests.findIndex(w => w.id === action.payload.id);
      if (index !== -1) {
        state.withdrawalRequests[index] = action.payload;
      }
    },
    approveWithdrawal: (state, action: PayloadAction<{ withdrawalId: string; approvedAmount?: number; processedBy: string }>) => {
      const withdrawal = state.withdrawalRequests.find(w => w.id === action.payload.withdrawalId);
      if (withdrawal) {
        withdrawal.status = action.payload.approvedAmount && action.payload.approvedAmount < withdrawal.requestedAmount 
          ? 'partially_approved' 
          : 'approved';
        withdrawal.approvedAmount = action.payload.approvedAmount || withdrawal.requestedAmount;
        withdrawal.processedBy = action.payload.processedBy;
        withdrawal.processedAt = new Date().toISOString();
      }
    },
    rejectWithdrawal: (state, action: PayloadAction<{ withdrawalId: string; reason: string; processedBy: string }>) => {
      const withdrawal = state.withdrawalRequests.find(w => w.id === action.payload.withdrawalId);
      if (withdrawal) {
        withdrawal.status = 'rejected';
        withdrawal.rejectionReason = action.payload.reason;
        withdrawal.processedBy = action.payload.processedBy;
        withdrawal.processedAt = new Date().toISOString();
      }
    },
    updateSystemStats: (state, action: PayloadAction<Partial<typeof initialState.systemStats>>) => {
      state.systemStats = { ...state.systemStats, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchAdminDataStart,
  fetchAdminDataSuccess,
  fetchAdminDataFailure,
  updateUser,
  updateUserCredibility,
  updateUserKYCStatus,
  addFlaggedSubmission,
  removeFlaggedSubmission,
  updateWithdrawalRequest,
  approveWithdrawal,
  rejectWithdrawal,
  updateSystemStats,
  clearError,
} = adminSlice.actions;

export default adminSlice.reducer;