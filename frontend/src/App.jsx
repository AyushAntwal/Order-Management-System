import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Products from './components/Products';
import Customers from './components/Customers';
import Orders from './components/Orders';
import { toastService } from './services/toast';

function App() {
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' }

  // Subscribe to global toast notifications
  useEffect(() => {
    const unsubscribe = toastService.subscribe((message, type) => {
      setToast({ message, type });
    });
    return unsubscribe;
  }, []);

  // Auto-dismiss toast notification after 4 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-textMain font-sans">
      {/* Sidenav component */}
      <Navbar />
      
      {/* Main Page Content */}
      <main className="flex-grow w-full md:pl-64 min-h-screen flex flex-col">
        <div className="flex-grow w-full max-w-6xl mx-auto px-4 md:px-8 py-6">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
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
