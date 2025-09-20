'use client';

import { useState, useEffect } from 'react';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showWarning, setShowWarning] = useState(true);

  // Simple password check (hardcoded for simplicity)
  const DEFAULT_PASSWORD = 'terminal123';

  useEffect(() => {
    // Check if already authenticated in this session
    const isAuth = sessionStorage.getItem('terminal-auth') === 'true';
    setIsAuthenticated(isAuth);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (password === DEFAULT_PASSWORD) {
      setIsAuthenticated(true);
      sessionStorage.setItem('terminal-auth', 'true');
      setError('');
    } else {
      setError('Invalid password');
      setPassword('');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('terminal-auth');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          {showWarning && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <strong className="font-bold">⚠️ Security Warning!</strong>
                  <p className="text-sm mt-1">
                    This web terminal provides full access to the host system. 
                    Only use this on trusted networks and with proper security measures.
                  </p>
                </div>
                <button
                  onClick={() => setShowWarning(false)}
                  className="ml-4 text-red-500 hover:text-red-700"
                >
                  ×
                </button>
              </div>
            </div>
          )}
          
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8">
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                Web Terminal Access
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Enter the password to access the terminal
              </p>
            </div>
            
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Enter password"
                  required
                />
              </div>
              
              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}
              
              <button
                type="submit"
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
              >
                Access Terminal
              </button>
            </form>
            
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-md">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                <strong>Default password:</strong> terminal123
                <br />
                <strong>Note:</strong> Change this password in production environments.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={handleLogout}
          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors"
        >
          Logout
        </button>
      </div>
      {children}
    </div>
  );
}
