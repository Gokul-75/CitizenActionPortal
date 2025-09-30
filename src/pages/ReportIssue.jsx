import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../services/auth';
import { getTodayUserIssues, recordNewIssue } from '../services/issueLimiter';

export default function ReportIssue({ addIssue }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [municipality, setMunicipality] = useState('City-A');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Allowed image formats
  const allowedFormats = ['image/jpeg', 'image/png', 'image/jpg'];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file format
    if (!allowedFormats.includes(file.type)) {
      setError('Unsupported file format. Only JPG and PNG allowed.');
      setImage(null);
      setImagePreview(null);
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('File too large. Max size is 2MB.');
      setImage(null);
      setImagePreview(null);
      return;
    }

    setError('');
    setImage(file);

    // Preview image
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    

    if (!title || !description || !category || !municipality) {
      setError('Please fill all required fields.');
      setSuccess('');
      return;
    }

    // Add new issue to parent list
    const newIssue = {
      title,
      description,
      category,
      municipality,
      reporterEmail: getUser().email,
      image: imagePreview, // base64 string, optional storage
    };

    const newId = addIssue(newIssue);
    recordNewIssue(getUser().email);
    setSuccess(`Issue reported successfully! Your Issue ID is ${newId}`);
    setTimeout(() => navigate('/my-issues'), 2000);

    // Clear form
    setTitle('');
    setDescription('');
    setCategory('');
    setMunicipality('City-A');
    setImage(null);
    setImagePreview(null);
  };

  return (
    <div className="bg-white p-8 rounded shadow-md max-w-lg mx-auto">
      <h2 className="text-2xl font-bold mb-6">Report an Issue</h2>

      {error && <p className="text-red-600 mb-4">{error}</p>}
      {success && <p className="text-green-600 mb-4">{success}</p>}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block font-semibold mb-1">
            Title <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            className="w-full border rounded p-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Short summary"
          />
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">
            Description <span className="text-red-600">*</span>
          </label>
          <textarea
            className="w-full border rounded p-2"
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed description of the issue"
          ></textarea>
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">
            Category <span className="text-red-600">*</span>
          </label>
          <select
            className="w-full border rounded p-2"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Select Category</option>
            <option value="pothole">Pothole</option>
            <option value="garbage">Garbage</option>
            <option value="broken_infrastructure">Broken Infrastructure</option>
            <option value="streetlight">Streetlight</option>
            <option value="water_supply">Water Supply</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">
            Municipality <span className="text-red-600">*</span>
          </label>
          <select
            className="w-full border rounded p-2"
            value={municipality}
            onChange={(e) => setMunicipality(e.target.value)}
          >
            <option value="">Select Municipality</option>
            <option value="City-A">City-A</option>
            <option value="City-B">City-B</option>
            <option value="Town-C">Town-C</option>
          </select>
        </div>

        <div className="mb-4">
          <label className="block font-semibold mb-1">Upload Image (optional)</label>
          <input
            type="file"
            accept=".jpg,.jpeg,.png"
            onChange={handleImageChange}
          />
          {imagePreview && (
            <img
              src={imagePreview}
              alt="Preview"
              className="mt-4 max-h-48 rounded border"
            />
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Submit Issue
        </button>
      </form>
    </div>
  );
}
