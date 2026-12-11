"use client";

import { useEffect, useState } from "react";
import X from "lucide-react/dist/esm/icons/x.js";
import CheckCircle from "lucide-react/dist/esm/icons/check-circle.js";
import AlertCircle from "lucide-react/dist/esm/icons/alert-circle.js";

/**
 * Custom Notification Component
 * @param {string} message - The message to display
 * @param {'success' | 'error'} type - Notification type
 * @param {boolean} isVisible - Control visibility
 * @param {function} onClose - Function to call on close
 */
const Notification = ({ message, type = "success", isVisible, onClose }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShow(true);
      // Auto dismiss after 5 seconds
      const timer = setTimeout(() => {
        handleClose();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      onClose();
    }, 300); // Wait for transition
  };

  if (!isVisible && !show) return null;

  return (
    <div
      className={`fixed top-5 left-1/2 transform -translate-x-1/2 z-[100] transition-all duration-300 ease-in-out ${
        show ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
      }`}
    >
      <div
        className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md border ${
          type === "success"
            ? "bg-[#012834]/90 border-[#45B7BA] text-white"
            : "bg-red-900/90 border-red-500 text-white"
        } min-w-[320px] max-w-[90vw]`}
      >
        {type === "success" ? (
          <CheckCircle className="w-6 h-6 text-[#45B7BA]" />
        ) : (
          <AlertCircle className="w-6 h-6 text-red-400" />
        )}

        <p className="flex-1 font-medium text-sm md:text-base">{message}</p>

        <button
          type="button"
          onClick={handleClose}
          className="p-1 hover:bg-white/10 rounded-full transition-colors"
        >
          <X className="w-4 h-4 opacity-70" />
        </button>
      </div>
    </div>
  );
};

export default Notification;
