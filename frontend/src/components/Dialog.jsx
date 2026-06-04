import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Dialog = ({ isOpen, onClose, title, children }) => {
  // Prevent background scrolling when dialog is active
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#260C1A]/40 backdrop-blur-sm">
      {/* Click outside backdrop to close */}
      <div className="absolute inset-0" onClick={onClose}></div>
      
      {/* Dialog Modal Container */}
      <div className="relative bg-card border border-brand/20 w-full max-w-lg rounded-custom shadow-xl overflow-hidden animate-slide-in flex flex-col max-h-[90vh] z-10">
        
        {/* Dialog Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b border-brand/10 bg-white/20 shrink-0">
          <h3 className="text-lg font-bold text-textMain">{title}</h3>
          <button
            onClick={onClose}
            className="text-textMain/75 hover:text-textMain p-1.5 rounded-full hover:bg-brand/10 transition-all duration-150"
            title="Close Dialog"
          >
            <X size={18} />
          </button>
        </div>
        
        {/* Dialog Scrollable Content */}
        <div className="p-5 overflow-y-auto bg-white/30 text-textMain flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Dialog;
