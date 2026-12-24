import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Loading from '../components/common/Loading';
import { useAuth } from '../features/auth';

interface ProtectedRouteProps {
  requiredRole?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ requiredRole }) => {
  const { isAuthenticated, isAdmin, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <Loading message="Loading authentication..." />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (requiredRole === 'admin' && !isAdmin) {
    return <Navigate to="/stocks" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
