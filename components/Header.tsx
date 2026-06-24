import React from 'react';
import { CompassIcon } from './icons/CompassIcon';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center py-4">
          <CompassIcon className="h-8 w-8 text-blue-600 mr-3" />
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 tracking-tight">
            Vishwa  Bhraman <span className="text-blue-600"></span>
          </h1>
        </div>
      </div>
    </header>
  );
};