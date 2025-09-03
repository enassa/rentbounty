import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { SubmissionsState, Submission } from '../../types';

const initialState: SubmissionsState = {
  submissions: [],
  mySubmissions: [],
  currentSubmission: null,
  isLoading: false,
  error: null,
};

const submissionsSlice = createSlice({
  name: 'submissions',
  initialState,
  reducers: {
    fetchSubmissionsStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    fetchSubmissionsSuccess: (state, action: PayloadAction<Submission[]>) => {
      state.isLoading = false;
      state.submissions = action.payload;
    },
    fetchSubmissionsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    fetchMySubmissionsSuccess: (state, action: PayloadAction<Submission[]>) => {
      state.mySubmissions = action.payload;
    },
    setCurrentSubmission: (state, action: PayloadAction<Submission | null>) => {
      state.currentSubmission = action.payload;
    },
    addSubmission: (state, action: PayloadAction<Submission>) => {
      state.submissions.push(action.payload);
      state.mySubmissions.unshift(action.payload);
    },
    updateSubmission: (state, action: PayloadAction<Submission>) => {
      const index = state.submissions.findIndex(s => s.id === action.payload.id);
      if (index !== -1) {
        state.submissions[index] = action.payload;
      }
      const myIndex = state.mySubmissions.findIndex(s => s.id === action.payload.id);
      if (myIndex !== -1) {
        state.mySubmissions[myIndex] = action.payload;
      }
      if (state.currentSubmission?.id === action.payload.id) {
        state.currentSubmission = action.payload;
      }
    },
    deleteSubmission: (state, action: PayloadAction<string>) => {
      state.submissions = state.submissions.filter(s => s.id !== action.payload);
      state.mySubmissions = state.mySubmissions.filter(s => s.id !== action.payload);
      if (state.currentSubmission?.id === action.payload) {
        state.currentSubmission = null;
      }
    },
    acceptSubmission: (state, action: PayloadAction<string>) => {
      const submission = state.submissions.find(s => s.id === action.payload);
      if (submission) {
        submission.status = 'accepted';
      }
      const mySubmission = state.mySubmissions.find(s => s.id === action.payload);
      if (mySubmission) {
        mySubmission.status = 'accepted';
      }
      if (state.currentSubmission?.id === action.payload) {
        state.currentSubmission.status = 'accepted';
      }
    },
    rejectSubmission: (state, action: PayloadAction<string>) => {
      const submission = state.submissions.find(s => s.id === action.payload);
      if (submission) {
        submission.status = 'rejected';
      }
      const mySubmission = state.mySubmissions.find(s => s.id === action.payload);
      if (mySubmission) {
        mySubmission.status = 'rejected';
      }
      if (state.currentSubmission?.id === action.payload) {
        state.currentSubmission.status = 'rejected';
      }
    },
    updateRewardReceived: (state, action: PayloadAction<{ submissionId: string; amount: number }>) => {
      const { submissionId, amount } = action.payload;
      const submission = state.submissions.find(s => s.id === submissionId);
      if (submission) {
        submission.rewardReceived = (submission.rewardReceived || 0) + amount;
      }
      const mySubmission = state.mySubmissions.find(s => s.id === submissionId);
      if (mySubmission) {
        mySubmission.rewardReceived = (mySubmission.rewardReceived || 0) + amount;
      }
      if (state.currentSubmission?.id === submissionId) {
        state.currentSubmission.rewardReceived = (state.currentSubmission.rewardReceived || 0) + amount;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchSubmissionsStart,
  fetchSubmissionsSuccess,
  fetchSubmissionsFailure,
  fetchMySubmissionsSuccess,
  setCurrentSubmission,
  addSubmission,
  updateSubmission,
  deleteSubmission,
  acceptSubmission,
  rejectSubmission,
  updateRewardReceived,
  clearError,
} = submissionsSlice.actions;

export default submissionsSlice.reducer;