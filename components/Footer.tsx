
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 mt-auto shadow-inner">
      <div className="container mx-auto px-4 md:px-8 py-6 text-center text-gray-500">
        <p>&copy; {new Date().getFullYear()} Image to UI Translator. All rights reserved.</p>
        <p className="text-sm">Crafted with ❤️ and AI</p>
      </div>
    </footer>
  );
};
