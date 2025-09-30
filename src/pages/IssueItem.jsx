// src/components/Issues/IssueItem.jsx
import React, { useState } from 'react';
import { getUser, isLoggedIn } from '../services/auth';
import { useNavigate } from 'react-router-dom';

export default function IssueItem({
  issue,
  user,
  expanded,
  onToggle,
  onComment,
  onUpvote,
  onAssign,
  onStatusChange,
  onReopen,
  workers,
  onClose,
}) {
  const [commentText, setCommentText] = useState('');
  const [assignee, setAssignee] = useState('');
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const navigate = useNavigate();

  const [resolutionImage, setResolutionImage] = useState(null);
  const handleAddComment = () => {
    if (!commentText.trim()) return;
    if (!isLoggedIn()) return navigate('/login');
    onComment(issue.id, { author: getUser().name, text: commentText.trim() });
    setCommentText('');
  };

  const handleUpvote = () => {
    if (!isLoggedIn()) return navigate('/login');
    onUpvote(issue.id, getUser().email);
  };

  const handleReopenSubmit = () => {
    if (!reopenReason.trim()) return;
    onReopen(issue.id, reopenReason);
    setShowReopenModal(false);
  };

  const handleResolutionImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setResolutionImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleStatusChange = (newStatus) => {
    onStatusChange(issue.id, newStatus, newStatus === 'Resolved' ? resolutionImage : null);
  }

  const isActionable = !['Closed', 'Reopened'].includes(issue.status);
  const canComment = issue.status !== 'Closed';

  const statusColorClass = {
    Reported: 'bg-blue-200 text-blue-800',
    Assigned: 'bg-yellow-200 text-yellow-800',
    'In Progress': 'bg-indigo-200 text-indigo-800',
    Resolved: 'bg-green-200 text-green-800',
    'Pending Reopen': 'bg-purple-200 text-purple-800',
    Reopened: 'bg-orange-200 text-orange-800',
    Closed: 'bg-gray-200 text-gray-800',
  }[issue.status] || 'bg-gray-200 text-gray-800';

  return (
    <li className="bg-white p-4 rounded-lg shadow">
      <div className="flex justify-between items-center cursor-pointer" onClick={onToggle}>
        <div>
          <p className="font-semibold text-lg">{issue.title} (ID: {issue.id})</p>
          <p className="text-sm text-gray-600">Municipality: {issue.municipality}</p>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColorClass}`}>
            {issue.status}
          </span>
          <span className="text-xl">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t">
          <p className="mb-2"><span className="font-semibold">Description:</span> {issue.description}</p>
          <p className="mb-4"><span className="font-semibold">Category:</span> {issue.category}</p>
          {issue.image && <img src={issue.image} alt="Issue" className="max-h-64 rounded border mb-4" />}

          {/* Officer Actions */}
          {user?.role === 'officer' && isActionable && !issue.assignedWorkerId && (
            <div className="flex items-center space-x-2 my-4">
              <select value={assignee} onChange={e => setAssignee(e.target.value)} className="p-1 border rounded text-sm">
                <option value="">Assign to worker...</option>
                {workers?.map(w => (
                  <option key={w.email} value={w.email}>{w.name} ({w.availabilityStatus || 'Available'})</option>
                ))}
              </select>
              <button onClick={() => onAssign(issue.id, assignee)} disabled={!assignee} className="bg-blue-500 text-white px-2 py-1 rounded text-sm hover:bg-blue-600 disabled:bg-gray-300">Assign</button>
            </div>
          )}

          {/* Officer close action */}
          {user?.role === 'officer' && issue.status === 'Reported' && (
            <div className="my-4">
              <button onClick={() => onClose(issue.id)} className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600">
                Close Issue
              </button>
            </div>
          )}

          {/* Worker Actions */}
          {user?.role === 'worker' && isActionable && (
            <div className="my-4 p-4 border rounded bg-gray-50 space-y-3">
              <label className="font-semibold mr-2">Update Status:</label>
              <select value={issue.status} onChange={e => handleStatusChange(e.target.value)} className="p-1 border rounded text-sm">
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>
              {issue.status !== 'Resolved' && (
                <div>
                  <label className="block text-sm font-medium">Add Resolution Image:</label>
                  <input type="file" accept="image/*" className="text-sm" onChange={handleResolutionImageUpload} />
                  {resolutionImage && <img src={resolutionImage} alt="Preview" className="mt-2 max-h-24 rounded" />}
                </div>
              )}
            </div>
          )}

          {/* Citizen Reopen Action */}
          {user?.role === 'citizen' && issue.status === 'Resolved' && !issue.reopenRequested && (
            <button onClick={() => setShowReopenModal(true)} className="mb-4 w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600">
              Reopen Issue
            </button>
          )}

          {/* Reopen Modal */}
          {showReopenModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                <h3 className="text-xl font-bold mb-4">Reopen Issue</h3>
                <p className="mb-4">Please provide a reason for reopening this issue.</p>
                <textarea
                  rows="4"
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  className="w-full p-2 border rounded mb-4"
                  placeholder="e.g., The pothole was not filled correctly."
                />
                <div className="flex justify-end space-x-4">
                  <button onClick={() => setShowReopenModal(false)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
                  <button onClick={handleReopenSubmit} className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600">Submit Request</button>
                </div>
              </div>
            </div>
          )}

          {/* Comments Section */}
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Comments ({issue.comments?.length || 0})</h4>
            <div className="space-y-2 max-h-48 overflow-y-auto border p-2 rounded bg-gray-50">
              {issue.comments?.length > 0 ? (
                issue.comments.map((comment) => (
                  <div key={comment.id} className="border-b pb-1 last:border-none">
                    <p><span className="font-semibold">{comment.author}:</span> <span dangerouslySetInnerHTML={{ __html: comment.text }} /></p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 italic">No comments yet.</p>
              )}
            </div>
          </div>

          {/* Upvote and Add Comment */}
          <div className="flex items-start justify-between">
            <button onClick={handleUpvote} className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 font-semibold py-2 px-3 rounded-lg bg-blue-100 hover:bg-blue-200">
              <span>👍</span>
              <span>Upvote ({issue.upvotes?.length || 0})</span>
            </button>
            {canComment && (
              <div className="flex-grow ml-4">
                <textarea
                  rows="2"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="w-full p-2 border rounded mb-2"
                />
                <button onClick={handleAddComment} className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 w-full">
                  Submit Comment
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </li>
  );
}