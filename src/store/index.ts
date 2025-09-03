import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import requestsSlice from './slices/requestsSlice';
import submissionsSlice from './slices/submissionsSlice';
import walletSlice from './slices/walletSlice';
import adminSlice from './slices/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    requests: requestsSlice,
    submissions: submissionsSlice,
    wallet: walletSlice,
    admin: adminSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;