// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';

import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/Common/ProtectedRoute';
import Navbar from './components/Common/Navbar';
import ReportIssue from './pages/ReportIssue';
import MyIssues from './pages/MyIssues';
import Index from './pages/Index';
import Profile from './pages/Profile';
import { isLoggedIn } from './services/auth';

function AppContent() {
  const location = useLocation();
  const isIndexPage = location.pathname === '/';
  const loggedIn = isLoggedIn();

  // Hide navbar on index page ONLY if user is NOT logged in.
  if (isIndexPage && !loggedIn) {
    return null;
  }

  return <Navbar />;
}

function App() {
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem('registered_users') || '[]'));
  const [issues, setIssues] = useState(() => JSON.parse(localStorage.getItem('issues') || '[]'));

  // Persist state to localStorage
  useEffect(() => {
    localStorage.setItem('registered_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('issues', JSON.stringify(issues));
  }, [issues]);

  const addIssue = (newIssue) => {
    const id = issues.length ? Math.max(...issues.map((i) => i.id)) + 1 : 1;
    const issueToAdd = {
      id,
      status: 'Reported',
      comments: [],
      assignedWorkerId: null,
      upvotes: [],
      ...newIssue,
    };
    setIssues(prevIssues => [...prevIssues, issueToAdd]);
    return id;
  };

  const updateIssueStatus = (issueId, status, resolutionImage = null) => {
    setIssues(prevIssues => {
      const newIssues = prevIssues.map(issue =>
        issue.id === issueId
          ? { ...issue, status, resolutionImage: resolutionImage || issue.resolutionImage }
          : issue
      );
      // If a resolution image is provided, add it as a comment
      if (resolutionImage) {
        const user = JSON.parse(localStorage.getItem('citizen_portal_user'));
        const commentText = `Issue marked as resolved. Attached image: <img src="${resolutionImage}" alt="Resolution" class="max-h-40 rounded" />`;
        const newComment = { id: Date.now(), author: user.name, text: commentText };
        return newIssues.map(issue => issue.id === issueId ? { ...issue, comments: [...issue.comments, newComment] } : issue);
      }
      return newIssues;
    });
  };

  const assignIssueToWorker = (issueId, workerId) => {
    setIssues(issues.map(issue =>
      issue.id === issueId ? { ...issue, assignedWorkerId: workerId, status: 'Assigned' } : issue
    ));
  };

  const addCommentToIssue = (issueId, comment) => {
    setIssues(issues.map(issue => {
      if (issue.id === issueId) {
        const newComment = { id: issue.comments.length + 1, ...comment };
        return { ...issue, comments: [...issue.comments, newComment] };
      }
      return issue;
    }));
  };

  const requestReopen = (issueId, reason) => {
    setIssues(issues.map(issue =>
      issue.id === issueId ? { ...issue, status: 'Pending Reopen', reopenReason: reason, reopenRequested: true } : issue
    ));
  };

  const upvoteIssue = (issueId, userEmail) => {
    setIssues(issues.map(issue => {
      if (issue.id === issueId) {
        const upvotes = issue.upvotes || [];
        if (upvotes.includes(userEmail)) {
          return { ...issue, upvotes: upvotes.filter(email => email !== userEmail) };
        } else {
          return { ...issue, upvotes: [...upvotes, userEmail] };
        }
      }
      return issue;
    }));
  };

  const approveReopen = (issueId) => {
    setIssues(issues.map(issue =>
      issue.id === issueId ? { ...issue, status: 'Reopened', assignedWorkerId: null, reopenReason: null } : issue
    ));
    addCommentToIssue(issueId, {
      author: 'System',
      text: 'Reopen request approved by officer. The issue is now active again.',
    });
  };

  const closeIssue = (issueId) => {
    setIssues(issues.map(issue =>
      issue.id === issueId ? { ...issue, status: 'Closed' } : issue
    ));
  };

  const removeUser = (userId) => {
    setUsers(users.filter(user => user.email !== userId));
  };

  const addUser = (newUser) => {
    setUsers(prevUsers => [...prevUsers, { ...newUser, approved: true }]);
  };

  const updateUser = (userId, updatedInfo) => {
    setUsers(users.map(user =>
      user.email === userId ? { ...user, ...updatedInfo } : user
    ));
    // If the currently logged-in user is updated, also update their session
    const currentUser = JSON.parse(localStorage.getItem('citizen_portal_user')); // Using the key directly for simplicity
    if (currentUser && currentUser.email === userId) {
      localStorage.setItem('citizen_portal_user', JSON.stringify({ ...currentUser, ...updatedInfo })); // Using the key directly for simplicity
    }
  };

  const updateUserPassword = (userId, newPassword) => {
    setUsers(users.map(user => user.email === userId ? { ...user, password: newPassword } : user));
  };

  return (
    <Router>
      <AppContent />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Index issues={issues} addCommentToIssue={addCommentToIssue} upvoteIssue={upvoteIssue} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard
              issues={issues}
              users={users}
              updateIssueStatus={updateIssueStatus}
              assignIssueToWorker={assignIssueToWorker}
              removeUser={removeUser}
              addUser={addUser}
              updateUser={updateUser}
              updateUserPassword={updateUserPassword}
              upvoteIssue={upvoteIssue}
              addCommentToIssue={addCommentToIssue}
              approveReopen={approveReopen}
              closeIssue={closeIssue}
            />
          </ProtectedRoute>
        } />
        <Route path="/report-issue" element={
          <ProtectedRoute roles={['citizen']}>
            <ReportIssue addIssue={addIssue} />
          </ProtectedRoute>
        } />
        <Route path="/my-issues" element={
          <ProtectedRoute roles={['citizen']}>
            <MyIssues issues={issues} addCommentToIssue={addCommentToIssue} requestReopen={requestReopen} upvoteIssue={upvoteIssue} key={JSON.stringify(issues)} />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <Profile updateUser={updateUser} updateUserPassword={updateUserPassword} />
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
