import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Customers from './components/Customers';
import Orders from './components/Orders';

// Backend endpoint configured from Vite env or fallback
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function App() {
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' }

  // Auto-dismiss toast notification after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-textMain font-sans">
      {/* Sidenav component */}
      <Navbar />
      
      {/* Main Page Content */}
      <main className="flex-grow w-full md:pl-64 min-h-screen flex flex-col">
        <div className="flex-grow w-full max-w-6xl mx-auto px-4 md:px-8 py-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard apiBase={API_BASE} triggerToast={triggerToast} />} />
            <Route path="/products" element={<Products apiBase={API_BASE} triggerToast={triggerToast} />} />
            <Route path="/customers" element={<Customers apiBase={API_BASE} triggerToast={triggerToast} />} />
            <Route path="/orders" element={<Orders apiBase={API_BASE} triggerToast={triggerToast} />} />
            {/* Fallback to dashboard */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </main>

      {/* Toast Notification HUD */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 px-5 py-3.5 rounded-custom text-white text-sm font-semibold shadow-lg z-50 flex items-center gap-2.5 animate-slide-in ${
            toast.type === 'success' 
              ? 'bg-emerald-600 border border-emerald-500' 
              : 'bg-rose-600 border border-rose-500'
          }`}
        >
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
