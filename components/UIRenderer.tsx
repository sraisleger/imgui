import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ClipboardCopyIcon, EyeIcon, CodeIcon, ExternalLinkIcon, LoadingSpinner, InformationCircleIcon } from './Icons';

interface UIRendererProps {
  htmlContent: string | null;
  onInternalLinkClick: (path: string) => void;
  isLoading?: boolean; // For linked page generation loading
  currentPath?: string;
  generationParams?: string; // e.g. "Generated from image X, with instructions Y, using Tailwind/React"
  templateStyle?: string; // e.g. "html", "jsx"
}

enum Tab {
  Preview = 'Preview',
  Code = 'Code',
}

export const UIRenderer: React.FC<UIRendererProps> = ({ 
  htmlContent, 
  onInternalLinkClick, 
  isLoading, 
  currentPath,
  generationParams,
  templateStyle
}) => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Preview);
  const [copySuccess, setCopySuccess] = useState<string>('');
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (htmlContent) {
      if (templateStyle && templateStyle.toLowerCase() !== 'html' && activeTab === Tab.Preview) {
        // If content is not HTML, default to Code tab or show preview with caution
        // For now, let's keep preview but user should be aware it might not render correctly.
      }
    } else {
      setActiveTab(Tab.Code); 
    }
  }, [htmlContent, templateStyle, activeTab]);

  const copyToClipboard = () => {
    if (!htmlContent) return;
    navigator.clipboard.writeText(htmlContent)
      .then(() => {
        setCopySuccess('Copied!');
        setTimeout(() => setCopySuccess(''), 2000);
      })
      .catch(err => {
        setCopySuccess('Failed to copy');
        console.error('Failed to copy text: ', err);
        setTimeout(() => setCopySuccess(''), 2000);
      });
  };

  const handleOpenInNewTab = () => {
    if (!htmlContent || (templateStyle && templateStyle.toLowerCase() !== 'html')) {
        alert("Opening in new tab is only supported for HTML template style previews.");
        return;
    }
    const blob = new Blob([`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Preview: ${currentPath || 'UI'}</title><script src="https://cdn.tailwindcss.com"></script><style>body { font-family: sans-serif; }</style></head><body>${htmlContent}</body></html>`], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    URL.revokeObjectURL(url); // Clean up
  };

  const handlePreviewClick = useCallback((event: MouseEvent) => {
    let target = event.target as HTMLElement;
    while (target && target.tagName !== 'A' && target !== previewRef.current) {
      target = target.parentElement as HTMLElement;
    }

    if (target && target.tagName === 'A') {
      const anchorElement = target as HTMLAnchorElement;
      const href = anchorElement.getAttribute('href'); 

      if (!href || href.startsWith('#') || href.toLowerCase().startsWith('javascript:')) {
        return;
      }

      const absoluteUrl = new URL(anchorElement.href, window.location.origin);
      
      if (absoluteUrl.origin !== window.location.origin || anchorElement.target === '_blank') {
        if (absoluteUrl.origin !== window.location.origin && anchorElement.target !== '_blank') {
          event.preventDefault();
          window.open(anchorElement.href, '_blank');
        }
        return;
      }
      
      event.preventDefault();
      onInternalLinkClick(href);
    }
  }, [onInternalLinkClick]);

  useEffect(() => {
    const currentPreviewRef = previewRef.current;
    if (activeTab === Tab.Preview && currentPreviewRef && htmlContent && templateStyle && templateStyle.toLowerCase() === 'html') {
      currentPreviewRef.addEventListener('click', handlePreviewClick);
      return () => {
        currentPreviewRef.removeEventListener('click', handlePreviewClick);
      };
    }
  }, [activeTab, htmlContent, handlePreviewClick, templateStyle]);


  const isPreviewable = templateStyle && templateStyle.toLowerCase() === 'html';

  return (
    <div className="p-4 sm:p-6 bg-gray-800 rounded-xl shadow-2xl flex-1 flex flex-col min-h-[400px] lg:min-h-0">
      <div className="flex items-center mb-4 border-b border-gray-700 pb-3 gap-2 flex-wrap">
        <div className="flex space-x-1">
          <button
            title="Preview"
            className={`px-3 py-2 font-medium rounded-md flex items-center space-x-2 ${activeTab === Tab.Preview ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'}`}
            onClick={() => setActiveTab(Tab.Preview)}
          >
            <EyeIcon className="w-5 h-5" /> <span>Preview</span>
          </button>
          <button
            title="Code"
            className={`px-3 py-2 font-medium rounded-md flex items-center space-x-2 ${activeTab === Tab.Code ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700 hover:text-gray-200'}`}
            onClick={() => setActiveTab(Tab.Code)}
          >
            <CodeIcon className="w-5 h-5" /> <span>Code ({templateStyle || 'N/A'})</span>
          </button>
        </div>
        <div className="flex-grow"></div> {/* Spacer */}
        {htmlContent && (
           <div className="flex space-x-1">
            <button
                onClick={handleOpenInNewTab}
                title={!isPreviewable ? "Open in New Tab (HTML only)" : "Open in New Tab"}
                disabled={!isPreviewable}
                className={`px-3 py-2 text-white rounded-md text-sm transition-colors flex items-center space-x-2 ${!isPreviewable ? 'bg-gray-600 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'}`}
              >
                <ExternalLinkIcon className="w-5 h-5" /> <span>Open</span>
            </button>
            <button
              onClick={copyToClipboard}
              title="Copy Code"
              className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md text-sm transition-colors flex items-center space-x-2"
            >
              <ClipboardCopyIcon className="w-5 h-5" /> <span>{copySuccess || 'Copy'}</span>
            </button>
          </div>
        )}
      </div>
      
      {generationParams && (
        <div className="mb-3 p-2 text-xs text-gray-400 bg-gray-750 rounded-md flex items-start">
          <InformationCircleIcon className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
          <span>{generationParams}</span>
        </div>
      )}


      <div className="flex-grow overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 bg-gray-800 bg-opacity-75 flex flex-col items-center justify-center z-10">
            <LoadingSpinner />
            <p className="mt-2 text-gray-300">Generating page for "{currentPath}"...</p>
          </div>
        )}
        {!htmlContent && !isLoading ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500">
             <CodeIcon className="w-16 h-16 mb-4 text-gray-600"/>
            <p className="text-lg">Your generated UI will appear here.</p>
            <p className="text-sm">Upload an image or type instructions, then click "Generate UI".</p>
          </div>
        ) : activeTab === Tab.Preview ? (
          isPreviewable ? (
            <div 
              ref={previewRef}
              className="h-full bg-white p-4 rounded-md overflow-auto custom-scrollbar"
            >
              {htmlContent ? (
                  <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
              ): (
                  <div className="h-full flex items-center justify-center text-gray-400">
                      <p>No preview available.</p>
                  </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 p-4 bg-gray-700 rounded-md">
              <EyeIcon className="w-12 h-12 mb-3 text-gray-500"/>
              <p className="font-semibold">Preview Not Available</p>
              <p className="text-sm text-center">Live preview is only available for 'HTML' template style.</p>
              <p className="text-sm text-center mt-1">Please use the 'Code ({templateStyle})' tab to view the generated output.</p>
            </div>
          )
        ) : ( // Code Tab
          <div className="h-full bg-gray-900 p-4 rounded-md overflow-auto custom-scrollbar">
            {htmlContent ? (
                 <pre className="text-sm text-gray-300 whitespace-pre-wrap break-all">{htmlContent}</pre>
            ) : (
                <div className="h-full flex items-center justify-center text-gray-400">
                    <p>No code to display.</p>
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};