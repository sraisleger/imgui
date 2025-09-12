
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4 md:px-8 py-6">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
          🖼️ Image to UI Translator ✨
        </h1>
        <p className="text-gray-400 mt-1">Powered by Gemini API and Tailwind CSS</p>
      </div>
    </header>
  );
};
