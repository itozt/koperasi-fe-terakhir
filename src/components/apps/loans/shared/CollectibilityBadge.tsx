'use client';

import React from 'react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface CollectibilityBadgeProps {
  status: string;
  className?: string;
}

const collectibilityConfig: Record<
  string,
  { label: string; className: string }
> = {
  lancar: {
    label: 'Lancar',
    className:
      'border-transparent bg-green-500 text-white shadow hover:bg-green-600',
  },
  kurang_lancar: {
    label: 'Kurang Lancar',
    className:
      'border-transparent bg-yellow-500 text-white shadow hover:bg-yellow-600',
  },
  diragukan: {
    label: 'Diragukan',
    className:
      'border-transparent bg-orange-500 text-white shadow hover:bg-orange-600',
  },
  macet: {
    label: 'Macet',
    className:
      'border-transparent bg-red-500 text-white shadow hover:bg-red-600',
  },
};

const CollectibilityBadge: React.FC<CollectibilityBadgeProps> = ({
  status,
  className,
}) => {
  const normalizedStatus = status?.toLowerCase();
  const config = collectibilityConfig[normalizedStatus];

  if (!config) {
    return (
      <Badge variant='outline' className={cn(className)}>
        {status}
      </Badge>
    );
  }

  return (
    <Badge className={cn(config.className, className)}>{config.label}</Badge>
  );
};

export default CollectibilityBadge;
