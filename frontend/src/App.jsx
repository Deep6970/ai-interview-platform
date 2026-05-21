import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/Toast';

// Layout
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import InterviewSetupPage from './pages/InterviewSetupPage';
import InterviewPage from './pages/InterviewPage';
import ResultPage from './pages/ResultPage';
import HistoryPage from './pages/HistoryPage';

// Simple and premium 404 page
const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-dark-900 flex flex-col justify-center items-center p-6 text-center font-sans">
      <div className="text-6xl font-extrabold text-indigo-500 mb-4 tracking-wider">404</div>
      <h2 className="text-2xl font-bold text-slate-200 mb-2">Resource Not Found</h2>
      <p className="text-slate-400 text-sm max-w-sm mb-8">
        The page you are looking for doesn't exist or has been relocated to another route path.
      </p>
      <a
        href="/"
        className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm shadow-md shadow-indigo-600/15"
      >
        Return to Safety
      </a>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Floating notifications */}
        <ToastContainer />

        <Routes>
          {/* Public Views */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Protected Dashboard Views */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="setup" element={<InterviewSetupPage />} />
            <Route path="interview/:id" element={<InterviewPage />} />
            <Route path="result/:id" element={<ResultPage />} />
            <Route path="history" element={<HistoryPage />} />
          </Route>

          {/* Page Fallbacks */}
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
