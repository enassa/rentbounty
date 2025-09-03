import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RequestsState, Request, FilterOptions, PaginationInfo } from '../../types';

const initialState: RequestsState = {
  requests: [],
  myRequests: [],
  currentRequest: null,
  filters: {},
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  isLoading: false,
  error: null,
};

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {
    fetchRequestsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchRequestsSuccess: (state, action: PayloadAction<{ requests: Request[]; pagination?: PaginationInfo }>) => {
      state.isLoading = false;
      state.requests = action.payload.requests;
      if (action.payload.pagination) {
        state.pagination = action.payload.pagination;
      }
    },
    fetchRequestsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchMyRequestsSuccess: (state, action: PayloadAction<Request[]>) => {
      state.myRequests = action.payload;
    },
    setCurrentRequest: (state, action: PayloadAction<Request | null>) => {
      state.currentRequest = action.payload;
    },
    addRequest: (state, action: PayloadAction<Request>) => {
      state.requests.unshift(action.payload);
      state.myRequests.unshift(action.payload);
    },
    updateRequest: (state, action: PayloadAction<Request>) => {
      const index = state.requests.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.requests[index] = action.payload;
      }
      const myIndex = state.myRequests.findIndex(r => r.id === action.payload.id);
      if (myIndex !== -1) {
        state.myRequests[myIndex] = action.payload;
      }
      if (state.currentRequest?.id === action.payload.id) {
        state.currentRequest = action.payload;
      }
    },
    deleteRequest: (state, action: PayloadAction<string>) => {
      state.requests = state.requests.filter(r => r.id !== action.payload);
      state.myRequests = state.myRequests.filter(r => r.id !== action.payload);
      if (state.currentRequest?.id === action.payload) {
        state.currentRequest = null;
      }
    },
    setFilters: (state, action: PayloadAction<FilterOptions>) => {
      state.filters = action.payload;
    },
    updateFilters: (state, action: PayloadAction<Partial<FilterOptions>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },
    incrementSubmissionCount: (state, action: PayloadAction<string>) => {
      const request = state.requests.find(r => r.id === action.payload);
      if (request) {
        request.submissionCount += 1;
      }
      const myRequest = state.myRequests.find(r => r.id === action.payload);
      if (myRequest) {
        myRequest.submissionCount += 1;
      }
      if (state.currentRequest?.id === action.payload) {
        state.currentRequest.submissionCount += 1;
      }
    },
    incrementAcceptedSubmissionCount: (state, action: PayloadAction<string>) => {
      const request = state.requests.find(r => r.id === action.payload);
      if (request) {
        request.acceptedSubmissionCount += 1;
      }
      const myRequest = state.myRequests.find(r => r.id === action.payload);
      if (myRequest) {
        myRequest.acceptedSubmissionCount += 1;
      }
      if (state.currentRequest?.id === action.payload) {
        state.currentRequest.acceptedSubmissionCount += 1;
      }
    },
    markRewardDistributed: (state, action: PayloadAction<string>) => {
      const request = state.requests.find(r => r.id === action.payload);
      if (request) {
        request.isRewardDistributed = true;
      }
      const myRequest = state.myRequests.find(r => r.id === action.payload);
      if (myRequest) {
        myRequest.isRewardDistributed = true;
      }
      if (state.currentRequest?.id === action.payload) {
        state.currentRequest.isRewardDistributed = true;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchRequestsStart,
  fetchRequestsSuccess,
  fetchRequestsFailure,
  fetchMyRequestsSuccess,
  setCurrentRequest,
  addRequest,
  updateRequest,
  deleteRequest,
  setFilters,
  updateFilters,
  clearFilters,
  incrementSubmissionCount,
  incrementAcceptedSubmissionCount,
  markRewardDistributed,
  clearError,
} = requestsSlice.actions;

export default requestsSlice.reducer;