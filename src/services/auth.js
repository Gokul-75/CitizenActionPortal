// src/services/auth.js

const TOKEN_KEY = 'citizen_portal_token';
const USER_KEY = 'citizen_portal_user';

// Save token and user info on login
export function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Remove session data on logout
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Get token
export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Get logged-in user info
export function getUser() {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

// Check if user is logged in
export function isLoggedIn() {
  return !!getToken() && !!getUser();
}

// Check if current user has a specific role
export function hasRole(role) {
  const user = getUser();
  if (!user) return false;
  return user.role === role;
}
