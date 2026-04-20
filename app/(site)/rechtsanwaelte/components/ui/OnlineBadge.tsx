import React from 'react';

/**
 * OnlineBadge Component
 * Afișează badge verde "Online" pentru avocați conectați
 */
export function OnlineBadge() {
  return (
    <div className="inline-flex items-center h-5 px-2 bg-green-50 border border-green-500 rounded-full">
      {/* Text */}
      <span className="text-xs font-medium text-green-700">
        Online
      </span>
    </div>
  );
}