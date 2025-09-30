// src/services/api.js

// Mock database
let users = [
  { id: 1, name: "Alice", email: "alice@example.com", password: "pass123", role: "citizen", active: true },
  { id: 2, name: "Officer Bob", email: "bob@example.com", password: "pass123", role: "officer", active: true },
  { id: 3, name: "Volunteer Carl", email: "carl@example.com", password: "pass123", role: "volunteer", active: true },
  { id: 4, name: "Admin Dana", email: "dana@example.com", password: "pass123", role: "admin", active: true }
];

let issues = [
  {
    id: 1,
    title: "Pothole on Main St",
    description: "Large pothole causing traffic issues",
    category: "pothole",
    status: "In Progress",
    reporterId: 1,
    assignedVolunteerId: 3,
    comments: [
      { id: 1, authorId: 2, authorName: "Officer Bob", text: "Inspection done, work started." },
      { id: 2, authorId: 1, authorName: "Alice", text: "Thanks for the update!" }
    ],
    imagePath: null,
    resolved: false,
    closed: false,
  }
];

// Utility to simulate async delay
const delay = (ms = 500) => new Promise(res => setTimeout(res, ms));

// Generate IDs
const generateId = (collection) =>
  collection.length > 0 ? Math.max(...collection.map((item) => item.id)) + 1 : 1;

// --- API methods ---

export const registerUser = async ({ name, email, password }) => {
  await delay();
  if (users.find(u => u.email === email)) {
    throw new Error("Email already exists");
  }
  const newUser = {
    id: generateId(users),
    name,
    email,
    password, // In real app, hash password
    role: "citizen",
    active: false, // Needs admin approval
  };
  users.push(newUser);
  return { message: "Registration successful. Await admin approval.", user: newUser };
};

export const loginUser = async ({ email, password }) => {
  await delay();
  const user = users.find(u => u.email === email);
  if (!user) throw new Error("Invalid credentials");
  if (!user.active) throw new Error("Account is inactive or locked");
  if (user.password !== password) throw new Error("Invalid credentials");

  // Return mock token and user info
  return {
    token: "mock-jwt-token",
    user: { id: user.id, name: user.name, role: user.role, email: user.email }
  };
};

export const reportIssue = async ({ title, description, category, reporterId, imagePath }) => {
  await delay();
  const newIssue = {
    id: generateId(issues),
    title,
    description,
    category,
    status: "Reported",
    reporterId,
    assignedVolunteerId: null,
    comments: [],
    imagePath: imagePath || null,
    resolved: false,
    closed: false,
  };
  issues.push(newIssue);
  return newIssue;
};

export const getIssuesByReporter = async (reporterId) => {
  await delay();
  return issues.filter(i => i.reporterId === reporterId);
};

export const getIssueById = async (issueId) => {
  await delay();
  const issue = issues.find(i => i.id === Number(issueId));
  if (!issue) throw new Error("Issue not found");
  return issue;
};

export const addComment = async ({ issueId, authorId, authorName, text }) => {
  await delay();
  const issue = issues.find(i => i.id === Number(issueId));
  if (!issue) throw new Error("Issue not found");
  const newComment = {
    id: issue.comments.length + 1,
    authorId,
    authorName,
    text,
  };
  issue.comments.push(newComment);
  return newComment;
};

export const assignIssueToVolunteer = async ({ issueId, volunteerId }) => {
  await delay();
  const issue = issues.find(i => i.id === Number(issueId));
  if (!issue) throw new Error("Issue not found");
  if (issue.assignedVolunteerId) throw new Error("Issue already assigned");

  const volunteer = users.find(u => u.id === volunteerId && u.role === "volunteer");
  if (!volunteer) throw new Error("Volunteer not found");

  issue.assignedVolunteerId = volunteerId;
  issue.status = "Assigned";
  return issue;
};

export const updateIssueStatus = async ({ issueId, status }) => {
  await delay();
  const issue = issues.find(i => i.id === Number(issueId));
  if (!issue) throw new Error("Issue not found");
  issue.status = status;

  if (status === "Resolved") {
    issue.resolved = true;
  }

  return issue;
};

export const closeIssue = async ({ issueId }) => {
  await delay();
  const issue = issues.find(i => i.id === Number(issueId));
  if (!issue) throw new Error("Issue not found");
  if (!issue.resolved) throw new Error("Issue must be resolved before closing");
  issue.closed = true;
  issue.status = "Closed";
  return issue;
};

export const getAllUsers = async () => {
  await delay();
  return users;
};

export const addUser = async ({ name, email, password, role }) => {
  await delay();
  if (users.find(u => u.email === email)) throw new Error("Email already exists");
  const newUser = {
    id: generateId(users),
    name,
    email,
    password,
    role,
    active: true,
  };
  users.push(newUser);
  return newUser;
};

export const updateUser = async ({ id, name, email, role, active }) => {
  await delay();
  const user = users.find(u => u.id === Number(id));
  if (!user) throw new Error("User not found");
  user.name = name ?? user.name;
  user.email = email ?? user.email;
  user.role = role ?? user.role;
  if (typeof active === "boolean") user.active = active;
  return user;
};

export const deleteUser = async (id) => {
  await delay();
  const index = users.findIndex(u => u.id === Number(id));
  if (index === -1) throw new Error("User not found");
  users.splice(index, 1);
  return { message: "User deleted" };
};

export const getAnalytics = async () => {
  await delay();
  // Simple stats for demonstration
  const totalIssues = issues.length;
  const resolvedIssues = issues.filter(i => i.resolved).length;
  const openIssues = totalIssues - resolvedIssues;
  const totalUsers = users.length;

  return {
    totalIssues,
    resolvedIssues,
    openIssues,
    totalUsers,
  };
};
