// OAuth2Callback.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const OAuth2Callback = () => {
  const navigate = useNavigate();
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const handleOAuth2Callback = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        const errorParam = urlParams.get('error');

        if (errorParam) {
          console.error('OAuth2 error:', errorParam);
          setError('Authentication failed. Please try again.');
          setIsProcessing(false);
          setTimeout(() => navigate('/login'), 2000);
          return;
        }

        if (token) {
          console.log('Processing OAuth2 token...');
          
          // Store token directly and redirect - let the AuthContext handle the rest
          localStorage.setItem('token', token);
          
          // Verify token by calling the backend
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'}/auth/me`, {
            method: 'GET',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const userData = await response.json();
            // console.log('OAuth2 login successful:', userData);
            
            // Navigate to home and let AuthContext pick up the token
            navigate('/dashboard/profile', { replace: true });
          } else {
            console.error('Failed to verify token:', response.status);
            localStorage.removeItem('token');
            setError('Authentication verification failed');
            setIsProcessing(false);
            setTimeout(() => navigate('/login'), 2000);
          }
        } else {
          setError('No authentication token received');
          setIsProcessing(false);
          setTimeout(() => navigate('/login'), 2000);
        }
      } catch (err) {
        console.error('OAuth2 callback error:', err);
        localStorage.removeItem('token');
        setError('Authentication failed. Please try again.');
        setIsProcessing(false);
        setTimeout(() => navigate('/login'), 2000);
      }
    };

    handleOAuth2Callback();
  }, []); // Empty dependency array to run only once

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <div className="text-red-500 text-4xl mb-4">❌</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">Authentication Failed</h2>
          <p className="text-red-600 mb-4">{error}</p>
          <p className="text-gray-500">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="text-center bg-white p-8 rounded-lg shadow-lg">
        <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Completing Authentication</h2>
        <p className="text-gray-600">Please wait while we log you in...</p>
      </div>
    </div>
  );
};

export default OAuth2Callback;