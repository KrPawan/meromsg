import React from 'react';

// Base shimmer animation class
const shimmerAnimation = "animate-pulse bg-gradient-to-r from-gray-300 via-gray-100 to-gray-300 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] animate-[shimmer_2s_infinite]";

// Generic shimmer block
export function ShimmerBlock({ className = "", width = "w-full", height = "h-4" }) {
  return (
    <div className={`${shimmerAnimation} ${width} ${height} rounded ${className}`}></div>
  );
}

// Card shimmer for dashboard cards
export function ShimmerCard({ className = "" }) {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 ${className}`}>
      <div className="space-y-4">
        <ShimmerBlock width="w-3/4" height="h-6" />
        <ShimmerBlock width="w-1/2" height="h-4" />
        <ShimmerBlock width="w-full" height="h-4" />
        <ShimmerBlock width="w-2/3" height="h-4" />
      </div>
    </div>
  );
}

// Table shimmer for data tables
export function ShimmerTable({ rows = 5, columns = 4 }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      {/* Table header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex space-x-4">
          {Array.from({ length: columns }).map((_, index) => (
            <ShimmerBlock key={index} width="w-24" height="h-4" />
          ))}
        </div>
      </div>
      
      {/* Table rows */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="px-6 py-4">
            <div className="flex space-x-4">
              {Array.from({ length: columns }).map((_, colIndex) => (
                <ShimmerBlock 
                  key={colIndex} 
                  width={colIndex === 0 ? "w-32" : "w-20"} 
                  height="h-4" 
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Button shimmer
export function ShimmerButton({ className = "" }) {
  return (
    <ShimmerBlock 
      width="w-24" 
      height="h-10" 
      className={`rounded-md ${className}`} 
    />
  );
}

// Stats card shimmer for dashboard overview
export function ShimmerStatsCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center">
        <div className="flex-1">
          <ShimmerBlock width="w-16" height="h-4" className="mb-2" />
          <ShimmerBlock width="w-12" height="h-8" />
        </div>
        <ShimmerBlock width="w-12" height="h-12" className="rounded-full" />
      </div>
    </div>
  );
}

// List item shimmer
export function ShimmerListItem({ showAvatar = false }) {
  return (
    <div className="flex items-center space-x-3 p-4">
      {showAvatar && <ShimmerBlock width="w-10" height="h-10" className="rounded-full" />}
      <div className="flex-1 space-y-2">
        <ShimmerBlock width="w-3/4" height="h-4" />
        <ShimmerBlock width="w-1/2" height="h-3" />
      </div>
      <ShimmerBlock width="w-20" height="h-8" className="rounded" />
    </div>
  );
}

// Form shimmer
export function ShimmerForm() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <ShimmerBlock width="w-20" height="h-4" />
        <ShimmerBlock width="w-full" height="h-10" className="rounded" />
      </div>
      <div className="space-y-2">
        <ShimmerBlock width="w-24" height="h-4" />
        <ShimmerBlock width="w-full" height="h-10" className="rounded" />
      </div>
      <div className="space-y-2">
        <ShimmerBlock width="w-16" height="h-4" />
        <ShimmerBlock width="w-full" height="h-24" className="rounded" />
      </div>
      <div className="flex space-x-3">
        <ShimmerButton />
        <ShimmerButton />
      </div>
    </div>
  );
}

// Page header shimmer
export function ShimmerPageHeader() {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-4">
        <div>
          <ShimmerBlock width="w-48" height="h-8" className="mb-2" />
          <ShimmerBlock width="w-64" height="h-4" />
        </div>
        <ShimmerButton className="w-32" />
      </div>
    </div>
  );
}

// Device card shimmer (specific for WhatsApp devices)
export function ShimmerDeviceCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <ShimmerBlock width="w-12" height="h-12" className="rounded-lg" />
          <div>
            <ShimmerBlock width="w-32" height="h-5" className="mb-1" />
            <ShimmerBlock width="w-24" height="h-4" />
          </div>
        </div>
        <ShimmerBlock width="w-20" height="h-6" className="rounded-full" />
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <ShimmerBlock width="w-20" height="h-4" />
          <ShimmerBlock width="w-28" height="h-4" />
        </div>
        <div className="flex justify-between">
          <ShimmerBlock width="w-16" height="h-4" />
          <ShimmerBlock width="w-32" height="h-4" />
        </div>
      </div>
      
      <div className="flex space-x-2 mt-4">
        <ShimmerButton className="flex-1" />
        <ShimmerButton className="w-20" />
      </div>
    </div>
  );
}

// Campaign card shimmer
export function ShimmerCampaignCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <ShimmerBlock width="w-40" height="h-6" />
        <ShimmerBlock width="w-16" height="h-6" className="rounded-full" />
      </div>
      
      <div className="space-y-3 mb-4">
        <ShimmerBlock width="w-full" height="h-4" />
        <ShimmerBlock width="w-3/4" height="h-4" />
        <div className="flex justify-between">
          <ShimmerBlock width="w-24" height="h-4" />
          <ShimmerBlock width="w-20" height="h-4" />
        </div>
      </div>
      
      <div className="flex space-x-2">
        <ShimmerButton className="flex-1" />
        <ShimmerButton className="w-16" />
        <ShimmerButton className="w-16" />
      </div>
    </div>
  );
}

// Template card shimmer
export function ShimmerTemplateCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between mb-3">
        <ShimmerBlock width="w-32" height="h-5" />
        <ShimmerBlock width="w-16" height="h-8" className="rounded" />
      </div>
      
      <div className="space-y-2 mb-4">
        <ShimmerBlock width="w-full" height="h-4" />
        <ShimmerBlock width="w-full" height="h-4" />
        <ShimmerBlock width="w-2/3" height="h-4" />
      </div>
      
      <div className="flex space-x-2">
        <ShimmerButton className="flex-1" />
        <ShimmerButton className="w-12" />
        <ShimmerButton className="w-12" />
      </div>
    </div>
  );
}
