'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
  variant?: 'default' | 'dots' | 'pulse';
}

export function LoadingSpinner({ 
  size = 'md', 
  className, 
  text,
  variant = 'default' 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  const textSizes = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  if (variant === 'dots') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        <div className={cn('animate-bounce rounded-full bg-primary', sizeClasses.sm)} style={{ animationDelay: '0ms' }} />
        <div className={cn('animate-bounce rounded-full bg-primary', sizeClasses.sm)} style={{ animationDelay: '150ms' }} />
        <div className={cn('animate-bounce rounded-full bg-primary', sizeClasses.sm)} style={{ animationDelay: '300ms' }} />
        {text && <span className={cn('ml-2 text-muted-foreground', textSizes[size])}>{text}</span>}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <div className={cn('animate-pulse rounded-full bg-primary', sizeClasses[size])} />
        {text && <span className={cn('text-muted-foreground', textSizes[size])}>{text}</span>}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <svg 
        className={cn('animate-spin text-primary', sizeClasses[size])}
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24"
      >
        <circle 
          className="opacity-25" 
          cx="12" 
          cy="12" 
          r="10" 
          stroke="currentColor" 
          strokeWidth="4"
        />
        <path 
          className="opacity-75" 
          fill="currentColor" 
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {text && <span className={cn('text-muted-foreground', textSizes[size])}>{text}</span>}
    </div>
  );
}

// Composant pour les états de chargement avec skeleton
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('animate-pulse', className)}>
      <div className="bg-muted rounded-lg h-48 w-full" />
    </div>
  );
}

export function SkeletonList({ 
  count = 3, 
  className 
}: { 
  count?: number; 
  className?: string; 
}) {
  return (
    <div className={cn('space-y-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="animate-pulse">
          <div className="bg-muted rounded-lg h-20 w-full" />
        </div>
      ))}
    </div>
  );
}

// Composant pour les états de chargement optimisés
export function OptimizedLoading({ 
  isLoading, 
  children, 
  fallback, 
  className 
}: { 
  isLoading: boolean; 
  children: React.ReactNode; 
  fallback?: React.ReactNode; 
  className?: string; 
}) {
  if (!isLoading) {
    return <>{children}</>;
  }

  if (fallback) {
    return <div className={className}>{fallback}</div>;
  }

  return (
    <div className={cn('flex items-center justify-center p-8', className)}>
      <LoadingSpinner size="lg" text="Chargement..." />
    </div>
  );
}
