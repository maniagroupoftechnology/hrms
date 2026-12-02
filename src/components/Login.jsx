// components/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
// Import the background image from assets folder
// Adjust the path if your assets folder is in public/ instead of src/
import backgroundImage from '../assets/background.jpg'; // Replace 'background.jpg' with your actual image filename
// Import the logo image from assets folder
import logo from '../assets/logo.png'; // Replace 'logo.png' with your actual logo filename (e.g., SVG or PNG for the company/portal logo)

const Login = () => {
  const [empId, setEmpId] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { loginByEmpId, error, user } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    // Basic validation
    if (!empId.trim()) {
      alert('Please enter Employee ID');
      setIsLoading(false);
      return;
    }

    // Call login function from AuthContext
    const result = await loginByEmpId(empId.trim());
    
    if (result.success) {
      // Navigate to dashboard on successful login
      navigate('/dashboard');
    } else {
      // Error is already set in AuthContext
      console.error('Login failed:', result.message);
    }
    
    setIsLoading(false);
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit(e);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed',
      }}
    >
      {/* Optional: Add a subtle overlay for better text readability */}
      <div className="absolute inset-0 bg-opacity-40"></div>
      
      <div className="relative max-w-md w-full space-y-8 bg-white bg-opacity-95 backdrop-blur-md p-8 rounded-2xl shadow-2xl border border-white/20">
        {/* Header */}
        <div className="text-center">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16  rounded-2xl flex items-center justify-center shadow-lg p-2">
              <img 
                src={logo} 
                alt="WorkFlow Logo" 
                className="w-12 h-12 object-contain" // Adjust size as needed; object-contain keeps aspect ratio
              />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Employee Login
          </h2>
          <p className="text-gray-600">
            Enter your Employee ID to continue
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            {/* Employee ID Field */}
            <div>
              <label htmlFor="empId" className="block text-sm font-medium text-gray-700 mb-1">
                Employee ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input
                  id="empId"
                  name="empId"
                  type="text"
                  autoComplete="off"
                  required
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-10 block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                  placeholder="EMP25123539"
                  disabled={isLoading}
                  autoFocus
                />
              </div>
              <p className="mt-1 text-xs text-gray-500">
                {/* Enter your employee ID (e.g., EMP25123539) */}
              </p>
            </div>
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-lg text-white font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200 ${
                isLoading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transform hover:scale-[1.02]'
              }`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Signing in...
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </div>
        </form>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 pt-4 border-t border-gray-200">
          <p>
            © {new Date().getFullYear()} WorkFlow Employee Portal. 
            All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;