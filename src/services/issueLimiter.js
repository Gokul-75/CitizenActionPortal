// src/services/issueLimiter.js

const ISSUE_LIMIT_KEY = 'issue_report_limit';

export const getTodayUserIssues = (userEmail) => {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const records = JSON.parse(localStorage.getItem(ISSUE_LIMIT_KEY) || '{}');

  if (!records[today] || !records[today][userEmail]) {
    return 0;
  }
  return records[today][userEmail];
};

export const recordNewIssue = (userEmail) => {
  const today = new Date().toISOString().split('T')[0];
  const records = JSON.parse(localStorage.getItem(ISSUE_LIMIT_KEY) || '{}');

  if (!records[today]) records[today] = {};
  records[today][userEmail] = (records[today][userEmail] || 0) + 1;

  localStorage.setItem(ISSUE_LIMIT_KEY, JSON.stringify(records));
};