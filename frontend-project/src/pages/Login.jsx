import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axiosConfig';

const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post('/users/login', formData);
      if (res.data.success) {
        localStorage.setItem('loggedIn', 'true');
        localStorage.setItem('username', res.data.user.username);
        navigate('/clients');
      }
    } catch (err) {
      setError('Invalid username or password');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[80vh] px-4">
      <div className="card w-full max-w-md border border-gray-100 shadow-xl rounded-2xl p-8 bg-white transition-all duration-300 hover:shadow-2xl">
        <h2 className="text-3xl font-extrabold mb-2 text-center text-blue-600">Login</h2>
        <p className="text-gray-500 text-center mb-6 text-sm">Welcome back to ERMS</p>
        {error && <p className="text-red-500 mb-4 text-center font-medium bg-red-50 p-2.5 rounded-lg border border-red-100">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Username</label>
            <input
              type="text" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" required
              value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="Enter your username"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-1 text-gray-700">Password</label>
            <input
              type="password" className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200" required
              value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter your password"
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-200 flex justify-center items-center transform active:scale-[0.98]">Login</button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-600 hover:underline font-bold transition-colors">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
