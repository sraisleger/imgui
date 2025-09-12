
import React from 'react';
import { AlertTriangleIcon } from './Icons';

interface ErrorDisplayProps {
  message: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => {
  if (!message) return null;

  return (
    <div
      className="bg-red-900 border-l-4 border-red-500 text-red-100 p-4 rounded-md shadow-md"
      role="alert"
    >
      <div className="flex items-center">
        <AlertTriangleIcon className="w-6 h-6 mr-3 text-red-400" />
        <div>
          <p className="font-semibold">Error</p>
          <p className="text-sm">{message}</p>
        </div>
      </div>
    </div>
  );
};
