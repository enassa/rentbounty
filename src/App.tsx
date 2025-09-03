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

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/feed" replace />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/requests/:id" element={<RequestDetailPage />} />
        <Route path="/post-request" element={<PostRequestPage />} />
        <Route path="/my-requests" element={<MyRequestsPage />} />
        <Route path="/submissions" element={<SubmissionsPage />} />
        <Route path="/wallet" element={<WalletPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/feed" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;