// components/reviews/ReviewStars.tsx
import * as React from "react";

interface ReviewStarsProps {
  rating: number;        // 0-5 (ex: 4.8)
  reviewCount?: number;  // număr reviews
  className?: string;
}

export function ReviewStars({ 
  rating, 
  reviewCount,
  className = ""
}: ReviewStarsProps) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {/* Single star icon - FILLED */}
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        width="14px"
        height="14px"
        fill="#ffb700"
        aria-hidden="true"
      >
        <path d="M23.555 8.729a1.505 1.505 0 0 0-1.406-.98h-6.087a.5.5 0 0 1-.472-.334l-2.185-6.193a1.5 1.5 0 0 0-2.81 0l-.005.016-2.18 6.177a.5.5 0 0 1-.471.334H1.85A1.5 1.5 0 0 0 .887 10.4l5.184 4.3a.5.5 0 0 1 .155.543l-2.178 6.531a1.5 1.5 0 0 0 2.31 1.684l5.346-3.92a.5.5 0 0 1 .591 0l5.344 3.919a1.5 1.5 0 0 0 2.312-1.683l-2.178-6.535a.5.5 0 0 1 .155-.543l5.194-4.306a1.5 1.5 0 0 0 .433-1.661" />
      </svg>

      {/* Rating score */}
      <span className="text-xs font-semibold text-gray-900">
        {rating.toFixed(1)}
      </span>

      {/* Review count */}
      {reviewCount !== undefined && reviewCount > 0 && (
        <span className="text-xs text-gray-600">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}