import React, { useState, useEffect } from 'react';
import { getUser, setSession } from '../services/auth';

export default function Profile({ updateUser, updateUserPassword }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const user = getUser();
    if (user) {
      setCurrentUser(user);
      setName(user.name);
      setEmail(user.email || '');
    }
  }, []);

  const handleInfoUpdate = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!email) {
      setError('Email cannot be empty.');
      return;
    }
    updateUser(currentUser.email, { email });
    // Also update the session to reflect the name change immediately
    setSession(localStorage.getItem('citizen_portal_token'), { ...currentUser, email });
    setSuccess('Profile information updated successfully!');
  };

  const handlePasswordUpdate = (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (currentPassword && currentUser.password !== currentPassword) {
      setError('Current password does not match.');
      return;
    }
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    updateUserPassword(currentUser.email, newPassword);
    setSuccess('Password updated successfully!');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  if (!currentUser) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-12">
      <div className="bg-white p-8 rounded shadow-md">
        <h2 className="text-2xl font-bold mb-6">Edit Profile Information</h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        {success && <p className="text-green-500 mb-4">{success}</p>}
        <form onSubmit={handleInfoUpdate} className="space-y-4">
          <div>
            <label className="block font-semibold">Full Name (cannot be changed)</label>
            <input type="text" value={name} readOnly className="w-full p-2 border rounded bg-gray-100" />
          </div>
          <div>
            <label className="block font-semibold">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <div>
            <label className="block font-semibold">Contact Number</label>
            <input type="tel" value={currentUser.contactNumber} className="w-full p-2 border rounded" />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700">Update Information</button>
        </form>
      </div>

      <div className="bg-white p-8 rounded shadow-md">
        <h2 className="text-2xl font-bold mb-6">Change Password</h2>
        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <div>
            <label className="block font-semibold">Current Password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <div>
            <label className="block font-semibold">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <div>
            <label className="block font-semibold">Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full p-2 border rounded" />
          </div>
          <button type="submit" className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700">Change Password</button>
        </form>
      </div>
    </div>
  );
}