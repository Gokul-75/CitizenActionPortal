import React from 'react';
import { Navigate } from 'react-router-dom';
import { getUser, isLoggedIn } from '../../services/auth';

/**
 * ProtectedRoute component with optional role-based access control.
 * 
 * Props:
 * - children: React nodes to render if authorized
 * - roles: optional array of allowed roles (e.g., ['admin', 'officer'])
 */
const ProtectedRoute = ({ children, roles }) => {
  if (!isLoggedIn()) {
    // No token or not logged in
    return <Navigate to="/" replace />;
  }

  if (roles && roles.length > 0) {
    const user = getUser();
    if (!user || !roles.includes(user.role)) {
      // User role not authorized
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
