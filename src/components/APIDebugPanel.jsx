/**
 * API Debug Panel Component
 * Shows actual API responses for debugging
 * Only visible in development mode
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Bug, X, RefreshCw } from 'lucide-react';

export function APIDebugPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState({});

  // Only show in development
  if (import.meta.env.PROD) {
    return null;
  }

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  async function testEndpoint(name, url) {
    setLoading(prev => ({ ...prev, [name]: true }));
    try {
      const response = await fetch(url);
      const data = await response.json();
      setResponses(prev => ({
        ...prev,
        [name]: {
          status: response.status,
          ok: response.ok,
          data: data,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
    } catch (error) {
      setResponses(prev => ({
        ...prev,
        [name]: {
          error: error.message,
          timestamp: new Date().toLocaleTimeString(),
        },
      }));
    } finally {
      setLoading(prev => ({ ...prev, [name]: false }));
    }
  }

  function testAll() {
    testEndpoint('footballLive', `${API_URL}/api/football/live`);
    testEndpoint('footballUpcoming', `${API_URL}/api/football/upcoming`);
    testEndpoint('basketballLive', `${API_URL}/api/basketball/live`);
    testEndpoint('news', `${API_URL}/api/news?limit=5`);
    testEndpoint('sportsNews', `${API_URL}/api/news/sports?pageSize=5`);
  }

  useEffect(() => {
    if (isOpen) {
      testAll();
    }
  }, [isOpen]);

  return (
    <>
      {/* Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 left-4 z-50 bg-red-600 text-white p-3 rounded-full shadow-lg hover:bg-red-700 transition-colors"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title="API Debug Panel"
      >
        <Bug className="w-5 h-5" />
      </motion.button>

      {/* Debug Panel */}
      {isOpen && (
        <motion.div
          initial={{ x: -400 }}
          animate={{ x: 0 }}
          className="fixed left-4 bottom-20 z-50 w-96 max-h-[80vh] bg-gray-900 border border-red-500 rounded-lg shadow-2xl overflow-hidden"
        >
          <div className="bg-red-600 text-white p-3 flex items-center justify-between">
            <h3 className="font-bold">API Debug Panel</h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={testAll}
                className="p-1 hover:bg-red-700 rounded"
                title="Refresh All"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-red-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 overflow-y-auto max-h-[calc(80vh-60px)] space-y-4">
            {Object.entries(responses).map(([name, response]) => (
              <div key={name} className="bg-gray-800 rounded p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-green-400">{name}</span>
                  <span className="text-xs text-gray-400">{response.timestamp}</span>
                </div>
                
                {response.error ? (
                  <div className="text-red-400 text-sm">{response.error}</div>
                ) : (
                  <>
                    <div className="text-xs text-gray-400 mb-2">
                      Status: {response.status} {response.ok ? '✅' : '❌'}
                    </div>
                    <div className="text-xs text-gray-300 bg-gray-900 p-2 rounded overflow-x-auto">
                      <pre className="whitespace-pre-wrap text-[10px]">
                        {JSON.stringify(response.data, null, 2)}
                      </pre>
                    </div>
                    
                    {/* Data Summary */}
                    {response.data && (
                      <div className="mt-2 text-xs text-gray-400">
                        {response.data.success ? '✅ Success' : '❌ Failed'}
                        {response.data.data?.matches && (
                          <span> | Matches: {response.data.data.matches.length}</span>
                        )}
                        {response.data.articles && (
                          <span> | Articles: {response.data.articles.length}</span>
                        )}
                        {response.data.data && Array.isArray(response.data.data) && (
                          <span> | Items: {response.data.data.length}</span>
                        )}
                      </div>
                    )}
                  </>
                )}
                
                {loading[name] && (
                  <div className="text-yellow-400 text-xs mt-2">Loading...</div>
                )}
              </div>
            ))}

            {Object.keys(responses).length === 0 && (
              <div className="text-center text-gray-400 py-8">
                Click "Refresh All" to test APIs
              </div>
            )}
          </div>
        </motion.div>
      )}
    </>
  );
}
