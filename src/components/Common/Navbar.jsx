import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { getUser, isLoggedIn, clearSession } from '../../services/auth';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isIndexPage = location.pathname === '/';
  const loggedIn = isLoggedIn();
  const user = getUser();

  const handleLogout = () => {
    clearSession();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-md p-4 flex justify-between items-center sticky top-0 z-40">
      {isIndexPage && user ? (
        <span className="text-xl font-bold text-gray-700">Welcome, {user.name}</span>
      ) : (
        <Link to="/" className="text-xl font-bold text-green-700">
          Citizen Action Portal
        </Link>
      )}

      <div className="space-x-4 flex items-center">
        {loggedIn ? (
          <>
            <Link to="/dashboard" className="text-gray-600 hover:text-green-700">
              Dashboard
            </Link>
            <Link to="/profile" className="text-gray-600 hover:text-green-700">
              Profile
            </Link>

            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded"
              title="Logout" style={{ color: 'white' }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="text-gray-600 hover:text-green-700">
              Login
            </Link>
            <Link to="/register" className="text-gray-600 hover:text-green-700">
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
