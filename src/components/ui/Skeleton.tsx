import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

export default function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-xl bg-slate-100', className)}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-white border border-slate-200/60 rounded-2xl p-6 space-y-4">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}
