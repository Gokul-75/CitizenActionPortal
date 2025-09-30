import React, { useState, useEffect } from 'react';
import { getUser } from '../services/auth';
import IssueItem from './IssueItem';
import Pagination from '../components/Common/Pagination';

export default function MyIssues({ issues, addCommentToIssue, requestReopen, upvoteIssue }) {
  const [myIssues, setMyIssues] = useState([]);
  const [expandedIssueId, setExpandedIssueId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const currentUser = getUser();

  useEffect(() => {
    if (currentUser) {
      setMyIssues(issues.filter(issue => issue.reporterEmail === currentUser.email));
    }
  }, [issues, currentUser]);

  const toggleExpand = (issueId) => {
    setExpandedIssueId(expandedIssueId === issueId ? null : issueId);
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = myIssues.slice(indexOfFirstItem, indexOfLastItem);
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold mb-6 text-center">My Reported Issues</h1>
      {myIssues.length === 0 ? (
        <p className="text-center text-gray-500">You have not reported any issues yet.</p>
      ) : (
        <>
          <ul className="space-y-4">
            {currentItems.map(issue => (
              <IssueItem
                key={issue.id}
                issue={issue}
                user={currentUser}
                expanded={expandedIssueId === issue.id}
                onToggle={() => toggleExpand(issue.id)}
                onComment={addCommentToIssue}
                onUpvote={upvoteIssue}
                onReopen={requestReopen}
              />
            ))}
          </ul>
          <Pagination itemsPerPage={itemsPerPage} totalItems={myIssues.length} paginate={paginate} currentPage={currentPage} />
        </>
      )}
    </div>
  );
}