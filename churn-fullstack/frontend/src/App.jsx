import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from './contexts/AuthContext';
import Login from './pages/login';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Settings from './pages/Settings';
import CustomerDetail from './pages/CustomerDetail';
import Workflows from './pages/Workflows';
import Layout from './components/Layout';
import Upload from './pages/Upload';
import RegisterTenant from './components/RegisterTenant';
import PaymentRecoveryModal from './components/PaymentRecoveryModal';
import LandingPage from './pages/LandingPage';
import WinBackCampaigns from './pages/WinBackCampaigns';
import FeedbackAnalytics from './pages/FeedbackAnalytics';
import RevenueImpact from './pages/RevenueImpact';

// This is a special guard that kicks out anyone who isn't logged in
function ProtectedRoute({ children }) {
  const { user } = useContext(AuthContext);

  if (!user) {
    // Not logged in? Go straight to the login page!
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/welcome" element={<LandingPage />} />
        <Route path="/register" element={<RegisterTenant />} />
        <Route path="/login" element={<Login />} />

        {/* The Protected Dashboard Layout Wrapper */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          {/* Index → Predictor / Dashboard */}
          <Route index element={<Dashboard />} />
          <Route path="feedback" element={<FeedbackAnalytics />} />
          <Route path="revenue" element={<RevenueImpact />} />
          <Route path="campaigns" element={<WinBackCampaigns />} />
          <Route path="upload" element={<Upload />} />
          <Route path="history" element={<History />} />
          <Route path="workflows" element={<Workflows />} />
          <Route path="customer/:id" element={<CustomerDetail />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch any weird URLs and send them home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}