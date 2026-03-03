import * as React from 'react';

import { cn } from '@/lib/utils';

type SkeletonProps = React.ComponentPropsWithoutRef<'div'>;

export default function Skeleton({ className, ...rest }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-shimmer bg-[#d0d5dd] dark:bg-[#2d3748]',
        className,
      )}
      style={
        {
          backgroundImage: `linear-gradient(to right, 
          var(--tw-skeleton-start) 0%, 
          var(--tw-skeleton-middle) 20%, 
          var(--tw-skeleton-end) 40%, 
          var(--tw-skeleton-start) 100%)`,
          backgroundSize: '700px 100%',
          backgroundRepeat: 'no-repeat',
          '--tw-skeleton-start': 'var(--skeleton-start-color)',
          '--tw-skeleton-middle': 'var(--skeleton-middle-color)',
          '--tw-skeleton-end': 'var(--skeleton-end-color)',
        } as React.CSSProperties
      }
      {...rest}
    />
  );
}
