import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [municipality, setMunicipality] = useState("City-A");
  const [contactNumber, setContactNumber] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name || !email || !password || !municipality || !contactNumber) {
      setError("All fields are required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!/^\d{10}$/.test(contactNumber)) {
      setError("Contact number must be 10 digits.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (!/^\d{10}$/.test(contactNumber)) {
      setError("Contact number must be 10 digits.");
      return;
    }

    // --- RECTIFIED MOCK REGISTRATION ---
    // Simulate storing the user in localStorage instead of an API call
    const existingUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
    const userExists = existingUsers.some(user => user.email === email);

    if (userExists) {
      setError("A user with this email already exists.");
      return;
    }

    const newUser = {
      name,
      email,
      password,
      role: 'citizen', // Hardcoded to citizen
      municipality,
      contactNumber,
      approved: true,
    };
    localStorage.setItem('registered_users', JSON.stringify([...existingUsers, newUser]));

    setSuccess("Registration successful! Redirecting to login...");
    setTimeout(() => navigate("/"), 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 py-12">
      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg p-8 rounded w-full max-w-md"
      >
        <h2 className="text-2xl font-bold mb-6 text-center">Citizen Registration</h2>

        {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
        {success && <p className="text-green-600 text-sm mb-4">{success}</p>}

        <div className="mb-4">
          <label className="block mb-1 font-semibold">Full Name</label>
          <input
            type="text"
            className="w-full p-2 border rounded"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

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

        <div className="mb-4">
          <label className="block mb-1 font-semibold">Contact Number</label>
          <input
            type="tel"
            className="w-full p-2 border rounded"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="Your phone number"
          />
        </div>

        <div className="mb-6">
          <label className="block mb-1 font-semibold">Municipality</label>
          <select
            className="w-full p-2 border rounded"
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
          >
            <option value="City-A">City-A</option>
            <option value="City-B">City-B</option>
            <option value="Town-C">Town-C</option>
          </select>
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 text-white p-2 rounded hover:bg-green-700"
        >
          Register
        </button>

        <p className="text-sm text-center mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
