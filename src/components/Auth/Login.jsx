// src/components/Auth/Login.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { setSession } from '../../services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('citizen');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // ✅ Basic validation
    if (!email || !password || !role) {
      setError('Please fill all fields.');
      return;
    }

    // --- RECTIFIED MOCK AUTHENTICATION ---
    // Check for hardcoded admin
    if (email === 'admin@cap.com' && password === 'admin123') {
      const user = { name: 'Admin', email, role: 'admin' };
      setSession('mock-admin-token', user);
      navigate('/dashboard');
    } else {
      // Check for registered users in localStorage
      const storedUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
      const foundUser = storedUsers.find(
        (user) => user.email === email && user.password === password && user.role === role
      );

      if (foundUser) {
        setSession('mock-user-token', foundUser);
        navigate('/dashboard');
      } else {
        setError('Invalid credentials or role');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 py-12">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg p-8 rounded w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Login to Citizen Action Portal</h2>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}

        <div className="mb-4">
          <label className="block mb-1 font-semibold">Email</label>
          <input
            type="email"
            className="w-full p-2 border rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="mb-4">
          <label className="block mb-1 font-semibold">Password</label>
          <input
            type="password"
            className="w-full p-2 border rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <div className="mb-6">
          <label className="block mb-1 font-semibold">Role</label>
          <select
            className="w-full p-2 border rounded"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="citizen">Citizen</option>
            <option value="officer">Officer</option>
            <option value="worker">Worker</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          Login
        </button>

        <p className="text-sm text-center mt-4">
          Don’t have an account?{' '}
          <Link to="/register" className="text-blue-600 hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}
