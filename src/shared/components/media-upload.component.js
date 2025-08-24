import React, { useState } from 'react';

export default function MediaUpload({ onMediaSelect, currentMediaUrl = '' }) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = async (file) => {
    if (!file) return;

    // Check file size (max 16MB for WhatsApp)
    const maxSize = 16 * 1024 * 1024; // 16MB
    if (file.size > maxSize) {
      alert('File size must be less than 16MB');
      return;
    }

    // Check file type
    const allowedTypes = [
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
      'video/mp4', 'video/avi', 'video/mov', 'video/wmv',
      'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a',
      'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('File type not supported. Please use images, videos, audio, or documents.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/upload/media', {
        method: 'POST',
        body: formData,
      });
      
      if (response.ok) {
        const result = await response.json();

        onMediaSelect(result.url);
        alert(`File uploaded successfully! URL: ${result.url}`);
      } else {
        const error = await response.json();
        console.error('Upload failed with error:', error);
        throw new Error(error.error || 'Upload failed');
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const removeMedia = () => {
    onMediaSelect('');
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Current Media Display */}
      {currentMediaUrl && (
        <div className="relative">
          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-green-600 dark:text-green-400 text-sm sm:text-lg">📎</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">Media Attached</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{currentMediaUrl}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeMedia}
                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200 text-xs sm:text-sm font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Area */}
      {!currentMediaUrl && (
        <div
          className={`border-2 border-dashed rounded-lg p-4 sm:p-6 text-center transition-colors ${
            dragActive
              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="space-y-2 sm:space-y-3">
            <div className="text-3xl sm:text-4xl">📎</div>
            <div>
              <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white">
                {uploading ? 'Uploading...' : 'Drop your file here, or click to browse'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Supports images, videos, audio, and documents (max 16MB)
              </p>
            </div>
            
            {!uploading && (
              <div className="flex justify-center">
                <label className="cursor-pointer bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-md transition-colors text-sm sm:text-base font-medium active:scale-95">
                  Choose File
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileInput}
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                  />
                </label>
              </div>
            )}
            
            {uploading && (
              <div className="flex justify-center">
                <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-green-600"></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* File Type Info */}
      <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
        <p className="font-medium">Supported formats:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2 text-xs">
          <div>
            <p className="font-medium">Images:</p>
            <p className="ml-2">JPEG, PNG, GIF, WebP</p>
          </div>
          <div>
            <p className="font-medium">Videos:</p>
            <p className="ml-2">MP4, AVI, MOV, WMV</p>
          </div>
          <div>
            <p className="font-medium">Audio:</p>
            <p className="ml-2">MP3, WAV, OGG, M4A</p>
          </div>
          <div>
            <p className="font-medium">Documents:</p>
            <p className="ml-2">PDF, DOC, DOCX</p>
          </div>
        </div>
        <p className="font-medium mt-2">Maximum file size: 16MB</p>
      </div>
    </div>
  );
}
