'use client';

import dynamic from 'next/dynamic';
import AuthGuard from '../components/AuthGuard';

// Dynamically import Terminal to avoid SSR issues
const Terminal = dynamic(() => import('../components/Terminal'), { 
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-96 bg-gray-900 text-white">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
        <p>Loading Terminal...</p>
      </div>
    </div>
  )
});

export default function Home() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
        <div className="max-w-7xl mx-auto">
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
              Web Terminal
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Access your host machine's terminal through the web browser
            </p>
          </header>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
            <Terminal className="h-[600px]" />
          </div>
          
          <footer className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>💡 Tip: Use Ctrl+C to interrupt commands, Ctrl+D to exit sessions</p>
          </footer>
        </div>
      </div>
    </AuthGuard>
  );
}
