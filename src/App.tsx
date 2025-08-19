import React, { useState, useEffect } from 'react';
import { Settings, Monitor } from 'lucide-react';
import AdminPanel from './components/AdminPanel';
import GuestPanel from './components/GuestPanel';
import { QueueManager } from './utils/queueManager';

const queueManager = new QueueManager();

function App() {
  const [currentView, setCurrentView] = useState<'admin' | 'guest'>('guest');
  const [, setUpdateTrigger] = useState(0);

  useEffect(() => {
    // Set up real-time update listener
    const unsubscribe = queueManager.addUpdateListener(() => {
      setUpdateTrigger(prev => prev + 1);
    });

    // Also set up periodic updates as fallback
    const interval = setInterval(() => {
      setUpdateTrigger(prev => prev + 1);
    }, 2000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const forceUpdate = () => {
    setUpdateTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Motor Workshop</h1>
              <p className="text-blue-100">Sistem Manajemen Antrian</p>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentView('guest')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  currentView === 'guest'
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'bg-blue-700 hover:bg-blue-500'
                }`}
              >
                <Monitor size={18} />
                Panel Tamu
              </button>
              <button
                onClick={() => setCurrentView('admin')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  currentView === 'admin'
                    ? 'bg-white text-blue-600 shadow-md'
                    : 'bg-blue-700 hover:bg-blue-500'
                }`}
              >
                <Settings size={18} />
                Panel Admin
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {currentView === 'admin' ? (
          <AdminPanel queueManager={queueManager} onUpdate={forceUpdate} />
        ) : (
          <GuestPanel queueManager={queueManager} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-gray-300">
            © 2025 Motor Workshop Queue Management System
          </p>
          <p className="text-gray-400 text-sm mt-1">
            Sistem manajemen antrian bengkel motor real-time
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;