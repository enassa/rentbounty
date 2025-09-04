import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './hooks/redux';
import { loginSuccess } from './store/slices/authSlice';
import Layout from './components/Layout';
import AuthPage from './components/AuthPage';
import FeedPage from './pages/feed/FeedPage';
import PostRequestPage from './pages/post-request/PostRequestPage';
import MyRequestsPage from './pages/my-requests/MyRequestsPage';
import SubmissionsPage from './pages/submissions/SubmissionsPage';
import WalletPage from './pages/wallet/WalletPage';
import ProfilePage from './pages/profile/ProfilePage';
import AdminPage from './pages/admin/AdminPage';
import RequestDetailPage from './pages/feed/RequestDetailPage';
import PaymentTest from './components/payment/PaymentTest';
import ProtectedRoute from './components/ProtectedRoute';
import { createDummyUsers, createDummyRequests, createDummySubmissions } from './data/dummyData';

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Initialize dummy data
    createDummyUsers();
    createDummyRequests();
    createDummySubmissions();

    // Check for stored auth
    const storedUser = localStorage.getItem('rentscout_user');
    if (storedUser) {
      dispatch(loginSuccess(JSON.parse(storedUser)));
    }
  }, [dispatch]);

  return (
    <Layout>
      <Routes>
        {/* Public routes - accessible without authentication */}
        <Route path="/" element={<FeedPage />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/requests/:id" element={<RequestDetailPage />} />
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Protected routes - require authentication */}
        <Route path="/post-request" element={
          <ProtectedRoute>
            <PostRequestPage />
          </ProtectedRoute>
        } />
        <Route path="/my-requests" element={
          <ProtectedRoute>
            <MyRequestsPage />
          </ProtectedRoute>
        } />
        <Route path="/submissions" element={
          <ProtectedRoute>
            <SubmissionsPage />
          </ProtectedRoute>
        } />
        <Route path="/wallet" element={
          <ProtectedRoute>
            <WalletPage />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/admin" element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        } />
        <Route path="/payment-test" element={
          <ProtectedRoute>
            <PaymentTest />
          </ProtectedRoute>
        } />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;