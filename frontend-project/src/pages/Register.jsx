import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axiosConfig';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Field Validations
    if (formData.username.trim().length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      const res = await API.post('/users/register', {
        username: formData.username,
        password: formData.password
      });

      if (res.data.success) {
        setSuccess(true);
        // Auto login
        localStorage.setItem('loggedIn', 'true');
        localStorage.setItem('username', res.data.user.username);
        
        setTimeout(() => {
          navigate('/clients');
        }, 1500);
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Registration failed. Please try again.');
      }
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh] px-4">
      <div className="card w-full max-w-md border border-gray-100 shadow-xl rounded-2xl p-8 bg-white transition-all duration-300 hover:shadow-2xl">
        <h2 className="text-3xl font-extrabold mb-2 text-center text-blue-600">Create Account</h2>
        <p className="text-gray-500 text-center mb-6 text-sm">Join Equipment Rental Management System (ERMS)</p>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4 border border-red-100 text-center font-medium animate-pulse">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm mb-4 border border-green-100 text-center font-semibold">
            Success! Redirecting you now...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Username</label>
            <input
              type="text"
              name="username"
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              value={formData.username}
              onChange={handleChange}
              placeholder="e.g. rental_manager"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Password</label>
            <input
              type="password"
              name="password"
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min. 6 characters"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              required
              className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat your password"
            />
          </div>

          <button
            type="submit"
            disabled={success}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex justify-center items-center gap-2 transform active:scale-[0.98]"
          >
            {success ? 'Registering...' : 'Register'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-bold transition-colors">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
