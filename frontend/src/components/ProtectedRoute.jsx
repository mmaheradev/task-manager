import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-[#141415]">
        <div className="flex items-center gap-3 text-[13px] text-[#737373] dark:text-[#85858b]">
          <div className="w-4 h-4 rounded-full border-2 border-black/15 dark:border-white/15 border-t-[#01949a] dark:border-t-[#dbe8d8] animate-spin" />
          <span>Loading workspace</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
