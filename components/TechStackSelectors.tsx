import React from 'react';
import { CSS_FRAMEWORKS, JS_LIBRARIES, TEMPLATE_STYLES } from '../constants';

interface TechStackSelectorsProps {
  cssFramework: string;
  onCssFrameworkChange: (value: string) => void;
  jsLibrary: string;
  onJsLibraryChange: (value: string) => void;
  templateStyle: string;
  onTemplateStyleChange: (value: string) => void;
  cdnLibraries: string;
  onCdnLibrariesChange: (value: string) => void;
  disabled?: boolean;
}

export const TechStackSelectors: React.FC<TechStackSelectorsProps> = ({
  cssFramework, onCssFrameworkChange,
  jsLibrary, onJsLibraryChange,
  templateStyle, onTemplateStyleChange,
  cdnLibraries, onCdnLibrariesChange,
  disabled
}) => {
  return (
    <div className="space-y-6 bg-gray-700 p-4 rounded-lg">
      <h3 className="text-md font-semibold text-gray-200 border-b border-gray-600 pb-2">
        Target Technology Stack
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="css-framework" className="block text-sm font-medium text-gray-300 mb-1">
            CSS Framework
          </label>
          <select
            id="css-framework"
            value={cssFramework}
            onChange={(e) => onCssFrameworkChange(e.target.value)}
            disabled={disabled}
            className="w-full p-2.5 bg-gray-600 border border-gray-500 rounded-md text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
            {CSS_FRAMEWORKS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="js-library" className="block text-sm font-medium text-gray-300 mb-1">
            JS Library/Framework
          </label>
          <select
            id="js-library"
            value={jsLibrary}
            onChange={(e) => onJsLibraryChange(e.target.value)}
            disabled={disabled}
            className="w-full p-2.5 bg-gray-600 border border-gray-500 rounded-md text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
            {JS_LIBRARIES.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="template-style" className="block text-sm font-medium text-gray-300 mb-1">
            Template Style
          </label>
          <select
            id="template-style"
            value={templateStyle}
            onChange={(e) => onTemplateStyleChange(e.target.value)}
            disabled={disabled}
            className="w-full p-2.5 bg-gray-600 border border-gray-500 rounded-md text-gray-200 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
          >
            {TEMPLATE_STYLES.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="cdn-libraries" className="block text-sm font-medium text-gray-300 mb-1">
            CDN Libraries (Optional)
          </label>
          <input
            type="text"
            id="cdn-libraries"
            value={cdnLibraries}
            onChange={(e) => onCdnLibrariesChange(e.target.value)}
            disabled={disabled}
            className="w-full p-2.5 bg-gray-600 border border-gray-500 rounded-md text-gray-200 placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
            placeholder="e.g., Chart.js, Lodash, D3.js"
          />
           <p className="text-xs text-gray-400 mt-1">Comma-separated names or keywords.</p>
        </div>
      </div>
    </div>
  );
};
