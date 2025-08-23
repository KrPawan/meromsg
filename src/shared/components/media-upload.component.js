import React, { useState } from 'react';

export default function MediaUpload({ onMediaSelect, currentMediaUrl = '' }) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = async (file) => {
    if (!file) return;

    console.log('Starting file upload:', {
      name: file.name,
      size: file.size,
      type: file.type
    });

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
      
      console.log('Sending upload request to /api/upload/media');
      
      const response = await fetch('/api/upload/media', {
        method: 'POST',
        body: formData,
      });
      
      console.log('Upload response status:', response.status);
      console.log('Upload response headers:', response.headers);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Upload successful:', result);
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
    <div className="space-y-4">
      {/* Current Media Display */}
      {currentMediaUrl && (
        <div className="relative">
          <div className="bg-gray-100 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600 text-lg">📎</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Media Attached</p>
                  <p className="text-xs text-gray-500">{currentMediaUrl}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={removeMedia}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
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
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="space-y-3">
            <div className="text-4xl">📎</div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {uploading ? 'Uploading...' : 'Drop your file here, or click to browse'}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Supports images, videos, audio, and documents (max 16MB)
              </p>
            </div>
            
            {!uploading && (
              <div className="flex justify-center">
                <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">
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
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* File Type Info */}
      <div className="text-xs text-gray-500 space-y-1">
        <p><strong>Supported formats:</strong></p>
        <ul className="list-disc list-inside space-y-1 ml-2">
          <li>Images: JPEG, PNG, GIF, WebP</li>
          <li>Videos: MP4, AVI, MOV, WMV</li>
          <li>Audio: MP3, WAV, OGG, M4A</li>
          <li>Documents: PDF, DOC, DOCX</li>
        </ul>
        <p><strong>Maximum file size:</strong> 16MB</p>
      </div>
    </div>
  );
}
