import React, { useState } from 'react';
import PropTypes from 'prop-types';
import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default ProtectedRoute;

async function loginUser(credentials) {
  return fetch('http://localhost:8080/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(credentials)
  })
    .then(data => data.json())
}

export default function Login({ setToken }) {
  const [username, setUserName] = useState();
  const [password, setPassword] = useState();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const token = await loginUser({
        username,
        password
      });
      setToken(token);
    } catch (err) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return(
    <div className="w-full min-h-screen bg-white text-black flex items-center justify-center font-sans">
      <div className="w-full max-w-sm border-2 border-black p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
        <h1 className="text-3xl font-bold mb-8 uppercase tracking-wide">Log In</h1>
        {error && <div className="text-white bg-black px-4 py-2 text-sm mb-6">{error}</div>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Username</span>
            <input 
              type="text" 
              onChange={e => setUserName(e.target.value)}
              disabled={loading}
              className="border-b-2 border-gray-300 focus:border-black outline-none px-0 py-2 transition-colors w-full bg-transparent font-medium"
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Password</span>
            <input 
              type="password" 
              onChange={e => setPassword(e.target.value)}
              disabled={loading}
              className="border-b-2 border-gray-300 focus:border-black outline-none px-0 py-2 transition-colors w-full bg-transparent font-medium"
            />
          </label>
          <div className="pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-black text-white hover:bg-gray-800 disabled:bg-gray-400 py-3 text-sm font-bold uppercase tracking-widest transition-colors"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

Login.propTypes = {
  setToken: PropTypes.func.isRequired
};