import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WalletState, Transaction, WithdrawalRequest } from '../../types';

const initialState: WalletState = {
  ownedCredits: 0,
  earnedCredits: 0,
  transactions: [],
  withdrawalRequests: [],
  isLoading: false,
  error: null,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    fetchWalletStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchWalletSuccess: (state, action: PayloadAction<{ ownedCredits: number; earnedCredits: number }>) => {
      state.isLoading = false;
      state.ownedCredits = action.payload.ownedCredits;
      state.earnedCredits = action.payload.earnedCredits;
    },
    fetchWalletFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    updateOwnedCredits: (state, action: PayloadAction<number>) => {
      state.ownedCredits = Math.max(0, action.payload);
    },
    updateEarnedCredits: (state, action: PayloadAction<number>) => {
      state.earnedCredits = Math.max(0, action.payload);
    },
    addOwnedCredits: (state, action: PayloadAction<number>) => {
      state.ownedCredits += action.payload;
    },
    addEarnedCredits: (state, action: PayloadAction<number>) => {
      state.earnedCredits += action.payload;
    },
    deductOwnedCredits: (state, action: PayloadAction<number>) => {
      state.ownedCredits = Math.max(0, state.ownedCredits - action.payload);
    },
    deductEarnedCredits: (state, action: PayloadAction<number>) => {
      state.earnedCredits = Math.max(0, state.earnedCredits - action.payload);
    },
    fetchTransactionsSuccess: (state, action: PayloadAction<Transaction[]>) => {
      state.transactions = action.payload;
    },
    addTransaction: (state, action: PayloadAction<Transaction>) => {
      state.transactions.unshift(action.payload);
    },
    fetchWithdrawalsSuccess: (state, action: PayloadAction<WithdrawalRequest[]>) => {
      state.withdrawalRequests = action.payload;
    },
    addWithdrawalRequest: (state, action: PayloadAction<WithdrawalRequest>) => {
      state.withdrawalRequests.unshift(action.payload);
    },
    updateWithdrawalRequest: (state, action: PayloadAction<WithdrawalRequest>) => {
      const index = state.withdrawalRequests.findIndex(w => w.id === action.payload.id);
      if (index !== -1) {
        state.withdrawalRequests[index] = action.payload;
      }
    },
    transferCredits: (state, action: PayloadAction<{ from: 'owned' | 'earned'; to: 'owned' | 'earned'; amount: number }>) => {
      const { from, to, amount } = action.payload;
      if (from === 'owned' && to === 'earned') {
        state.ownedCredits = Math.max(0, state.ownedCredits - amount);
        state.earnedCredits += amount;
      } else if (from === 'earned' && to === 'owned') {
        state.earnedCredits = Math.max(0, state.earnedCredits - amount);
        state.ownedCredits += amount;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchWalletStart,
  fetchWalletSuccess,
  fetchWalletFailure,
  updateOwnedCredits,
  updateEarnedCredits,
  addOwnedCredits,
  addEarnedCredits,
  deductOwnedCredits,
  deductEarnedCredits,
  fetchTransactionsSuccess,
  addTransaction,
  fetchWithdrawalsSuccess,
  addWithdrawalRequest,
  updateWithdrawalRequest,
  transferCredits,
  clearError,
} = walletSlice.actions;

export default walletSlice.reducer;