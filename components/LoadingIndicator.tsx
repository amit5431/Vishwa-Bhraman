import React, { useState, useEffect } from 'react';
import { LOADING_MESSAGES } from '../constants';

export const LoadingIndicator: React.FC = () => {
  const [message, setMessage] = useState(LOADING_MESSAGES[0]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMessage(LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]);
    }, 2500);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="mt-12 flex flex-col items-center justify-center p-8 bg-white rounded-2xl shadow-lg border border-gray-100">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
        <div className="absolute inset-0 border-t-4 border-blue-600 rounded-full animate-spin"></div>
      </div>
      <p className="mt-4 text-lg font-semibold text-gray-700">Crafting your adventure...</p>
      <p className="mt-2 text-gray-500 text-center transition-opacity duration-500">{message}</p>
    </div>
  );
};
