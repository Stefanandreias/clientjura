"use client";

// Componenta Skeleton optimizată și profesională

// ✅ 1. BASE SKELETON COMPONENT - Reusable
interface SkeletonProps {
  className?: string;
  variant?: 'default' | 'text' | 'circular' | 'rectangular';
}

function Skeleton({ className = '', variant = 'default' }: SkeletonProps) {
  const baseClasses = 'relative overflow-hidden bg-gray-200/60';
  
  const variantClasses = {
    default: 'rounded',
    text: 'rounded h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  return (
    <div 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      aria-live="polite"
      aria-busy="true"
    >
      {/* Shimmer effect overlay */}
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-linear-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

// ✅ 2. LAWYER CARD SKELETON - Clean și organizat
export function LawyerCardSkeleton() {
  return (
    <li className="bg-white rounded-2xl overflow-hidden shadow-sm">
      {/* Image skeleton */}
      <Skeleton className="h-40 w-full" variant="rectangular" />

      {/* Content */}
      <div className="p-3 space-y-3">
        {/* Nume */}
        <Skeleton className="h-5 w-3/4" />

        {/* Rating */}
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-4" variant="circular" />
          <Skeleton className="h-4 w-16" />
        </div>

        {/* Specializări */}
        <Skeleton className="h-3 w-full" />

        {/* Limbi vorbite */}
        <div className="flex flex-wrap gap-2 pt-1">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>

        {/* Online badge */}
        <Skeleton className="h-5 w-36" />

        {/* Spacer */}
        <div className="pt-2" />

        {/* Preț */}
        <div className="flex flex-col items-center gap-1">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-2 w-32" />
        </div>

        {/* Button */}
        <Skeleton className="h-9 w-full rounded-xl" />
      </div>
    </li>
  );
}

// ✅ 3. LOADING STATE pentru listă de avocați
export function LawyerListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <LawyerCardSkeleton key={i} />
      ))}
    </ul>
  );
}

// ✅ 4. DEMO pentru vizualizare
export default function SkeletonDemo() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">Lawyer Card Skeleton</h2>
          <LawyerListSkeleton count={3} />
        </div>

        <div className="bg-white p-6 rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Base Skeleton Components</h3>
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600 mb-2">Text variant:</p>
              <Skeleton className="w-64" variant="text" />
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">Circular variant:</p>
              <Skeleton className="w-12 h-12" variant="circular" />
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-2">Rectangular variant:</p>
              <Skeleton className="w-full h-32" variant="rectangular" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}