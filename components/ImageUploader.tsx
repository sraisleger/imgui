
import React, { useState, useCallback, useRef } from 'react';
import { UploadCloudIcon, XIcon, ImageIcon } from './Icons';


interface ImageUploaderProps {
  onImageReady: (file: File | null, base64Data: string | null, mimeType: string | null) => void;
  isProcessing: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageReady, isProcessing }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file (PNG, JPG, GIF, WebP).');
      setImagePreview(null);
      setFileName(null);
      onImageReady(null, null, null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('File size exceeds 5MB. Please upload a smaller image.');
        setImagePreview(null);
        setFileName(null);
        onImageReady(null, null, null);
        return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      const mimeType = file.type;
      const base64Data = result.split(',')[1];
      setImagePreview(result);
      setFileName(file.name);
      onImageReady(file, base64Data, mimeType);
    };
    reader.onerror = () => {
      setError('Failed to read file.');
      setImagePreview(null);
      setFileName(null);
      onImageReady(null, null, null);
    };
    reader.readAsDataURL(file);
  }, [onImageReady]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  }, []);
  
  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (isProcessing) return;
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile, isProcessing]);

  const handleRemoveImage = () => {
    setImagePreview(null);
    setFileName(null);
    setError(null);
    onImageReady(null, null, null);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset file input
    }
  };

  return (
    <div className="space-y-4">
      <label htmlFor="image-upload" className="block text-sm font-medium text-gray-300 mb-1">
        Upload UI Image
      </label>
      <div 
        className={`w-full p-6 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors duration-150
                    ${isProcessing ? 'border-gray-600 bg-gray-700' : 'border-gray-500 hover:border-blue-500 bg-gray-700 hover:bg-gray-600'}`}
        onClick={() => !isProcessing && fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input
          id="image-upload"
          type="file"
          accept="image/png, image/jpeg, image/gif, image/webp"
          onChange={handleFileChange}
          ref={fileInputRef}
          className="hidden"
          disabled={isProcessing}
        />
        {imagePreview ? (
          <div className="relative group">
            <img
              src={imagePreview}
              alt="Preview"
              className="max-h-60 w-auto mx-auto rounded-md shadow-md object-contain"
            />
            {fileName && <p className="text-xs text-gray-400 mt-2 truncate">{fileName}</p>}
            <button
              onClick={(e) => { e.stopPropagation(); handleRemoveImage(); }}
              className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove image"
              disabled={isProcessing}
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <UploadCloudIcon className="w-12 h-12 mb-2" />
            <p className="font-semibold">Click to upload or drag & drop</p>
            <p className="text-xs">PNG, JPG, GIF, WebP (Max 5MB)</p>
          </div>
        )}
      </div>
      {error && <p className="text-sm text-red-400 mt-2">{error}</p>}
      {!imagePreview && !error && (
        <div className="p-4 bg-gray-700 rounded-md text-gray-400 text-sm flex items-start">
          <ImageIcon className="w-8 h-8 mr-3 flex-shrink-0 text-blue-400" />
          <div>
            <strong>Tip:</strong> For best results, use clear screenshots of UIs. Complex backgrounds or heavily stylized images might be harder to interpret.
          </div>
        </div>
      )}
    </div>
  );
};

