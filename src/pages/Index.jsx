import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import IssueItem from './IssueItem';
import Pagination from '../components/Common/Pagination';
import { isLoggedIn, getUser } from '../services/auth';

// Placeholder for a visual flow chart component
const SystemFlow = () => (
  <div className="text-center p-8 bg-white rounded-lg shadow-lg">
    <h3 className="text-2xl font-bold mb-4">How It Works</h3>
    <div className="flex flex-col md:flex-row justify-around items-center space-y-4 md:space-y-0 md:space-x-4">
      <div className="flex flex-col items-center">
        <div className="text-4xl mb-2">📝</div>
        <h4 className="font-semibold">1. Report Issue</h4>
        <p className="text-sm text-gray-600">Citizens report civic issues with details and photos.</p>
      </div>
      <div className="text-2xl text-gray-400 hidden md:block">➡️</div>
      <div className="flex flex-col items-center">
        <div className="text-4xl mb-2">👮</div>
        <h4 className="font-semibold">2. Assign Task</h4>
        <p className="text-sm text-gray-600">Municipal officers verify and assign tasks to workers.</p>
      </div>
      <div className="text-2xl text-gray-400 hidden md:block">➡️</div>
      <div className="flex flex-col items-center">
        <div className="text-4xl mb-2">🛠️</div>
        <h4 className="font-semibold">3. Resolve & Update</h4>
        <p className="text-sm text-gray-600">Workers resolve the issue and update the status.</p>
      </div>
    </div>
  </div>
);

export default function Index({ issues, addCommentToIssue, upvoteIssue }) {
  const navigate = useNavigate();
  const [issueFilter, setIssueFilter] = useState('All');
  const [expandedIssueId, setExpandedIssueId] = useState(null); // State for expanded issue
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const user = getUser();

  const toggleExpand = (issueId) => {
    setExpandedIssueId(expandedIssueId === issueId ? null : issueId);
  };

  const filteredIssues = issues
    .filter(i => !['Resolved', 'Closed'].includes(i.status))
    .filter(i => issueFilter === 'All' || i.municipality === issueFilter);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredIssues.slice(indexOfFirstItem, indexOfLastItem);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="bg-gray-50">
      {/* Header Section */}
      <header className="bg-green-700 text-white text-center p-12 shadow-lg">
        <h1 className="text-5xl font-bold mb-2">Citizen Action Portal</h1>
        <p className="text-xl">Your platform for a better community.</p>
        {!isLoggedIn() && (
          <div className="mt-6 space-x-4">
            <Link to="/login" className="bg-white text-green-800 font-semibold py-2 px-6 rounded-full hover:bg-gray-200">Login</Link>
            <Link to="/register" className="border-2 border-white text-white font-semibold py-2 px-6 rounded-full hover:bg-white hover:text-green-800">Register</Link>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="container mx-auto p-8 space-y-16">
        {/* System Analytics */}
        <section id="analytics">
          {/* The analytics section seems to have been removed in your provided code, I'll keep it this way unless you want it back. */}
        </section>

        {/* System Flow */}
        <section id="flow">
          <SystemFlow />
        </section>

        {/* Issue Insights */}
        <section id="insights">
          <h2 className="text-3xl font-bold text-center mb-8">Live Issue Insights</h2>
          <div className="flex justify-center mb-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
            <select
              value={issueFilter}
              onChange={e => setIssueFilter(e.target.value)}
              className="p-2 border rounded-md shadow-sm"
            >
              <option value="All">All Municipalities</option>
              <option value="City-A">City-A</option>
              <option value="City-B">City-B</option>
              <option value="Town-C">Town-C</option>
            </select>
          </div>
          </div>
          <ul className="space-y-4">
            {currentItems.map(issue => (
              <IssueItem
                key={issue.id}
                issue={issue}
                user={user}
                expanded={expandedIssueId === issue.id} // Pass expanded state
                onToggle={() => toggleExpand(issue.id)}
                onComment={addCommentToIssue}
                onUpvote={upvoteIssue}
              />
            ))}
          </ul>
          <Pagination
            itemsPerPage={itemsPerPage}
            totalItems={filteredIssues.length}
            paginate={paginate}
            currentPage={currentPage}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center p-6">
        <div className="container mx-auto">
          <p>&copy; {new Date().getFullYear()} Citizen Action Portal. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}