// src/pages/Dashboard.jsx
import React, { useEffect, useState, useReducer, useMemo } from "react";
import { Link } from "react-router-dom";
import IssueItem from "./IssueItem";
import Pagination from "../components/Common/Pagination";
import { getUser } from "../services/auth";

export default function Dashboard({
  issues,
  users,
  updateIssueStatus,
  assignIssueToWorker,
  removeUser,
  addUser,
  addCommentToIssue,
  upvoteIssue,
  updateUser,
  approveReopen,
  closeIssue,
}) {
  const [user, setUser] = useState(null);
  // Admin filter states
  const [adminUserFilters, setAdminUserFilters] = useState({ role: 'All', municipality: 'All' });
  const [adminIssueFilters, setAdminIssueFilters] = useState({ status: 'All', municipality: 'All', worker: 'All' });
  // Worker filter states
  const [officerWorkerFilter, setOfficerWorkerFilter] = useState('All');
  const [expandedIssueId, setExpandedIssueId] = useState(null);
  const [workerTaskFilter, setWorkerTaskFilter] = useState('All');

  const [newUser, setNewUser] = useReducer(
    (state, newState) => ({ ...state, ...newState }),
    { name: '', email: '', password: '', role: 'worker', municipality: 'City-A', contactNumber: '' }
  );
  const [editingUser, setEditingUser] = useState(null);
  const [adminFormError, setAdminFormError] = useState('');
  const [resolutionImage, setResolutionImage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  useEffect(() => {
    const loggedInUser = getUser();
    if (loggedInUser) {
      // Find the latest user data from the main `users` state
      const freshUserData = users.find(u => u.email === loggedInUser.email);
      const userToSet = freshUserData || loggedInUser;
      setUser(userToSet);
      // Also update localStorage to ensure session is fresh
      localStorage.setItem('citizen_portal_user', JSON.stringify(userToSet));
    }
  }, [users]);

  const workersInAdminMunicipality = useMemo(() =>
    users.filter(u => u.role === 'worker' && (adminIssueFilters.municipality === 'All' || u.municipality === adminIssueFilters.municipality)),
    [users, adminIssueFilters.municipality]
  );

  const handleAddUser = (e) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email || !newUser.password || !newUser.contactNumber) {
      setAdminFormError('Please fill all fields to add a user.');
      return;
    }
    if (users.some(u => u.email === newUser.email || u.contactNumber === newUser.contactNumber)) {
      setAdminFormError('A user with this email or contact number already exists.');
      return;
    }
    addUser(newUser);
    setAdminFormError('');
    setNewUser({ name: '', email: '', password: '', contactNumber: '' }); // Reset form
  };

  const handleUpdateUser = (e) => {
    e.preventDefault();
    if (window.confirm(`Are you sure you want to transfer ${editingUser.name} to ${editingUser.municipality}?`)) {
      updateUser(editingUser.email, { municipality: editingUser.municipality });
      setEditingUser(null);
    }
  };

  const getAnalytics = (municipality) => {
    const relevantIssues = !municipality || municipality === 'All'
      ? issues
      : issues.filter(i => i.municipality === municipality);

    return {
      totalIssues: relevantIssues.length,
      resolved: relevantIssues.filter(i => i.status === 'Resolved').length,
      closed: relevantIssues.filter(i => i.status === 'Closed').length,
      pending: relevantIssues.filter(i => !['Resolved', 'Closed'].includes(i.status)).length,
    };
  };

  const handleResolutionImageUpload = (e, issueId) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setResolutionImage({ issueId, image: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleStatusUpdateWithImage = (issueId, status) => {
    if (status === 'Resolved' && resolutionImage && resolutionImage.issueId === issueId) {
      updateIssueStatus(issueId, status, resolutionImage.image);
      setResolutionImage(null);
    } else {
      updateIssueStatus(issueId, status);
    }
  };

  const adminAnalytics = getAnalytics('All');
  const officerAnalytics = user ? getAnalytics(user.municipality) : {};

  if (!user) {
    return <div>Loading...</div>;
  }

  const toggleExpand = (issueId) => {
    setExpandedIssueId(expandedIssueId === issueId ? null : issueId);
  };

  const { role } = user;

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Update User: {editingUser.name}</h3>
            <form onSubmit={handleUpdateUser}>
              <div className="mb-4">
                <label className="block font-semibold mb-1">Municipality</label>
                <select
                  value={editingUser.municipality}
                  onChange={(e) => setEditingUser(prev => ({ ...prev, municipality: e.target.value }))}
                  className="w-full p-2 border rounded"
                >
                  <option value="City-A">City-A</option>
                  <option value="City-B">City-B</option>
                  <option value="Town-C">Town-C</option>
                </select>
              </div>
              <div className="flex justify-end space-x-4">
                <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {role !== 'admin' && (
      <h1 className="text-3xl font-bold mb-6">
        Hello, {user.name}
      </h1>
      )}

      {role === 'citizen' && (
        <>
          <p className="mb-4">Welcome, Citizen! You can report issues and track your requests.</p>
          <div className="space-x-4">
            <Link
              to="/report-issue"
              className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Report New Issue
            </Link>
            <Link
              to="/my-issues"
              className="inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              View My Issues
            </Link>
          </div>
        </>
      )}

      {role === 'officer' && (
        <>
          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Analytics for {user.municipality}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white rounded shadow text-center"><p className="text-2xl font-bold">{officerAnalytics.totalIssues}</p><p>Total Issues</p></div>
              <div className="p-4 bg-white rounded shadow text-center"><p className="text-2xl font-bold text-yellow-600">{officerAnalytics.pending}</p><p>Pending</p></div>
              <div className="p-4 bg-white rounded shadow text-center"><p className="text-2xl font-bold text-green-600">{officerAnalytics.resolved}</p><p>Resolved</p></div>
              <div className="p-4 bg-white rounded shadow text-center"><p className="text-2xl font-bold text-purple-600">{officerAnalytics.closed}</p><p>Closed</p></div>
            </div>
          </div>

          <h2 className="text-2xl font-semibold mb-4">
            Issue Management ({user.municipality})
          </h2>
          {issues.filter(issue => issue.municipality === user.municipality && issue.status !== 'Closed').length === 0 ? (
            <p>No issues reported in your municipality.</p>
          ) : (
            <ul className="space-y-2">
              {issues
                .filter(issue => issue.municipality === user.municipality && issue.status !== 'Closed')
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map(issue => (
                  <IssueItem
                    key={issue.id}
                    issue={issue}
                    user={user}
                    expanded={expandedIssueId === issue.id}
                    onToggle={() => toggleExpand(issue.id)}
                    onComment={addCommentToIssue}
                    onUpvote={upvoteIssue}
                    onAssign={assignIssueToWorker}
                    onClose={closeIssue}
                    workers={users.filter(u => u.role === 'worker' && u.municipality === user.municipality)}
                  />
                ))}
            </ul>
          )}
          <Pagination
            itemsPerPage={itemsPerPage}
            totalItems={issues.filter(issue => issue.municipality === user.municipality && issue.status !== 'Closed').length}
            paginate={setCurrentPage}
            currentPage={currentPage}
          />
        </>
      )}

      {role === 'officer' && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Reopen Requests</h2>
          {issues.filter(i => i.municipality === user.municipality && i.status === 'Pending Reopen').length === 0 ? (
            <p>No pending reopen requests.</p>
          ) : (
            <ul className="space-y-2">
              {issues
                .filter(i => i.municipality === user.municipality && i.status === 'Pending Reopen')
                .map(task => (
                <li key={task.id} className="p-4 bg-yellow-100 rounded shadow">
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm my-2"><strong>Reason:</strong> {task.reopenReason}</p>
                  <div className="space-x-2">
                    <button onClick={() => approveReopen(task.id)} className="bg-green-500 text-white px-2 py-1 rounded text-sm hover:bg-green-600">Approve</button>
                    <button onClick={() => closeIssue(task.id)} className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600">Reject & Close</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {role === 'officer' && (
        <div className="mt-8">
          <h2 className="text-2xl font-semibold mb-4">Workers in {user.municipality}</h2>
          <div className="mb-4">
            <label className="mr-2 font-semibold">Filter by availability:</label>
            <select value={officerWorkerFilter} onChange={e => setOfficerWorkerFilter(e.target.value)} className="p-1 border rounded">
              <option value="All">All</option>
              <option value="Available">Available</option>
              <option value="In Work">In Work</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>
          <ul className="space-y-2">
            {users
              .filter(u => u.role === 'worker' && u.municipality === user.municipality && (officerWorkerFilter === 'All' || (u.availabilityStatus || 'Available') === officerWorkerFilter))
              .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
              .map(w => (
                <li key={w.email} className="p-4 bg-white rounded shadow flex justify-between items-center">
                  <div>
                    <p className="font-semibold">{w.name}</p>
                    <p className="text-sm text-gray-500">{w.email}</p>
                  </div>
                  <span className="text-sm font-semibold text-gray-700">{w.availabilityStatus || 'Available'}</span>
                </li>
              ))
            }
          </ul>
          <Pagination
            itemsPerPage={itemsPerPage}
            totalItems={users.filter(u => u.role === 'worker' && u.municipality === user.municipality && (officerWorkerFilter === 'All' || (u.availabilityStatus || 'Available') === officerWorkerFilter)).length}
            paginate={setCurrentPage}
            currentPage={currentPage}
          />
        </div>
      )}

      {role === 'worker' && (
        <>
          <div className="mb-6 p-4 bg-white rounded shadow">
            <h3 className="font-semibold mb-2">Update Your Availability</h3>
            <select
              className="p-2 border rounded"
              value={user.availabilityStatus || 'Available'}
              onChange={(e) => updateUser(user.email, { availabilityStatus: e.target.value })}
            >
              <option value="Available">Available</option>
              <option value="In Work">In Work</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>

          <h2 className="text-2xl font-semibold mb-4">Your Assigned Tasks</h2>

          <div className="mb-4">
            <label className="mr-2 font-semibold">Filter by status:</label>
            <select value={workerTaskFilter} onChange={e => setWorkerTaskFilter(e.target.value)} className="p-1 border rounded">
              <option value="All">All</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>

          {issues.filter(issue => issue.assignedWorkerId === user.email && issue.status !== 'Closed').length === 0 ? (
            <p>You have no assigned tasks.</p>
          ) : (
            <ul className="space-y-2">
              {issues
                .filter(task => task.assignedWorkerId === user.email && task.status !== 'Closed' && (workerTaskFilter === 'All' || task.status === workerTaskFilter))
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map(issue => (
                  <IssueItem
                    key={issue.id}
                    issue={issue}
                    user={user}
                    expanded={expandedIssueId === issue.id}
                    onToggle={() => toggleExpand(issue.id)}
                    onComment={addCommentToIssue}
                    onUpvote={upvoteIssue}
                    onStatusChange={updateIssueStatus}
                  />
                ))}
            </ul>
          )}
          <Pagination
            itemsPerPage={itemsPerPage}
            totalItems={issues.filter(task => task.assignedWorkerId === user.email && task.status !== 'Closed' && (workerTaskFilter === 'All' || task.status === workerTaskFilter)).length}
            paginate={setCurrentPage}
            currentPage={currentPage}
          />
        </>
      )}

      {role === 'admin' && (
        <>
          <h2 className="text-2xl font-semibold mb-4">Overall System Analytics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 text-center">
            <div className="p-4 bg-white rounded shadow"><p className="text-2xl font-bold">{adminAnalytics.totalIssues}</p><p>Total Issues</p></div>
            <div className="p-4 bg-white rounded shadow"><p className="text-2xl font-bold text-yellow-600">{adminAnalytics.pending}</p><p>Pending</p></div>
            <div className="p-4 bg-white rounded shadow"><p className="text-2xl font-bold text-green-600">{adminAnalytics.resolved}</p><p>Resolved</p></div>
            <div className="p-4 bg-white rounded shadow"><p className="text-2xl font-bold text-purple-600">{adminAnalytics.closed}</p><p>Closed</p></div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Issue Oversight</h2>
            <div className="flex flex-wrap gap-4 mb-4 p-4 bg-gray-200 rounded">
              <div>
                <label className="block text-sm font-medium">By Municipality</label>
                <select value={adminIssueFilters.municipality} onChange={e => setAdminIssueFilters(prev => ({ ...prev, municipality: e.target.value, worker: 'All' }))} className="p-2 border rounded">
                  <option value="All">All</option>
                  <option value="City-A">City-A</option>
                  <option value="City-B">City-B</option>
                  <option value="Town-C">Town-C</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">By Status</label>
                <select value={adminIssueFilters.status} onChange={e => setAdminIssueFilters(prev => ({ ...prev, status: e.target.value }))} className="p-2 border rounded">
                  <option value="All">All</option>
                  {['Reported', 'Assigned', 'In Progress', 'Resolved', 'Pending Reopen', 'Reopened', 'Closed'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium">By Worker</label>
                <select value={adminIssueFilters.worker} onChange={e => setAdminIssueFilters(prev => ({ ...prev, worker: e.target.value }))} className="p-2 border rounded">
                  <option value="All">All</option>
                  {workersInAdminMunicipality.map(w => <option key={w.email} value={w.email}>{w.name}</option>)}
                </select>
              </div>
            </div>

            <ul className="space-y-2">
              {[...issues]
                .filter(issue =>
                  (adminIssueFilters.municipality === 'All' || issue.municipality === adminIssueFilters.municipality) &&
                  (adminIssueFilters.status === 'All' || issue.status === adminIssueFilters.status) &&
                  (adminIssueFilters.worker === 'All' || issue.assignedWorkerId === adminIssueFilters.worker)
                )
                .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                .map(task => {
                  const assignedWorker = users.find(u => u.email === task.assignedWorkerId);
                  return (
                    <li key={task.id} className="p-4 bg-white rounded shadow">
                      <div className="flex justify-between items-center">
                        <div>
                          <p>{task.title} <span className="text-sm text-gray-500">({task.municipality})</span></p>
                          <p className="font-semibold text-sm">{task.status}</p>
                        </div>

                        {task.assignedWorkerId ? (
                          <span className="text-sm text-gray-600">
                            Assigned to: {assignedWorker?.name || 'N/A'}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-500 italic">Unassigned</span>
                        )}
                      </div>
                      {task.resolutionImage && <img src={task.resolutionImage} alt="Resolution" className="mt-2 max-h-40 rounded" />}
                    </li>
                  );
                })}
            </ul>
            <Pagination
              itemsPerPage={itemsPerPage}
              totalItems={issues.filter(issue =>
                (adminIssueFilters.municipality === 'All' || issue.municipality === adminIssueFilters.municipality) &&
                (adminIssueFilters.status === 'All' || issue.status === adminIssueFilters.status) &&
                (adminIssueFilters.worker === 'All' || issue.assignedWorkerId === adminIssueFilters.worker)).length}
              paginate={setCurrentPage}
              currentPage={currentPage}
            />
          </div>

          <div className="mb-8 p-4 bg-gray-100 rounded">
            <h3 className="text-xl font-semibold mb-4">Add New User</h3>
            {adminFormError && <p className="text-red-500 text-sm mb-2">{adminFormError}</p>}
            <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ name: e.target.value })}
                className="p-2 border rounded"
              />
              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ email: e.target.value })}
                className="p-2 border rounded"
              />
              <input
                type="password"
                placeholder="Password"
                value={newUser.password}
                onChange={(e) => setNewUser({ password: e.target.value })}
                className="p-2 border rounded"
              />
              <input
                type="tel"
                placeholder="Contact Number"
                value={newUser.contactNumber}
                onChange={(e) => setNewUser({ contactNumber: e.target.value })}
                className="p-2 border rounded"
              />
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ role: e.target.value })}
                className="p-2 border rounded"
              >
                <option value="worker">Worker</option>
                <option value="officer">Officer</option>
              </select>
              <select
                value={newUser.municipality}
                onChange={(e) => setNewUser({ municipality: e.target.value })}
                className="p-2 border rounded"
              >
                <option value="City-A">City-A</option>
                <option value="City-B">City-B</option>
                <option value="Town-C">Town-C</option>
              </select>
              <button
                type="submit"
                className="bg-green-600 text-white p-2 rounded hover:bg-green-700 md:col-span-2 lg:col-span-4"
              >
                Add User
              </button>
            </form>
          </div>

          <h2 className="text-2xl font-semibold mb-4">User Management</h2>
          <div className="flex space-x-4 mb-4 p-4 bg-gray-200 rounded">
            <div>
              <label className="block text-sm font-medium">Filter by Role</label>
              <select value={adminUserFilters.role} onChange={e => setAdminUserFilters(prev => ({ ...prev, role: e.target.value }))} className="p-2 border rounded">
                <option value="All">All Roles</option>
                <option value="citizen">Citizen</option>
                <option value="worker">Worker</option>
                <option value="officer">Officer</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium">Filter by Municipality</label>
              <select value={adminUserFilters.municipality} onChange={e => setAdminUserFilters(prev => ({ ...prev, municipality: e.target.value }))} className="p-2 border rounded">
                <option value="All">All Municipalities</option>
                <option value="City-A">City-A</option>
                <option value="City-B">City-B</option>
                <option value="Town-C">Town-C</option>
              </select>
            </div>
          </div>
          <ul className="mb-6 space-y-2">
            {users
              .filter(u => u.role !== 'admin' && (adminUserFilters.role === 'All' || u.role === adminUserFilters.role) && (adminUserFilters.municipality === 'All' || u.municipality === adminUserFilters.municipality))
              .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
              .map(u => (
              <li key={u.email} className="p-4 bg-white rounded shadow flex justify-between items-center">
                <div>
                  <p>{u.name} ({u.role})</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <div className="space-x-2">
                  <button onClick={() => setEditingUser(u)} className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600">
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to remove ${u.name}?`)) {
                        removeUser(u.email);
                      }
                    }} className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination
            itemsPerPage={itemsPerPage}
            totalItems={users.filter(u => u.role !== 'admin' && (adminUserFilters.role === 'All' || u.role === adminUserFilters.role) && (adminUserFilters.municipality === 'All' || u.municipality === adminUserFilters.municipality)).length}
            paginate={setCurrentPage}
            currentPage={currentPage}
          />

        </>
      )}
    </div>
  );
}
