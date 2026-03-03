'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import React from 'react';

interface SummaryItem {
  title: string;
  value: string;
  description?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
}

interface SavingSummaryCardsProps {
  items: SummaryItem[];
}

export default function SavingSummaryCards({ items }: SavingSummaryCardsProps) {
  return (
    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
      {items.map((item, index) => (
        <Card key={index} className='transition-shadow hover:shadow-md'>
          <CardContent className='p-6'>
            <div className='flex items-center justify-between'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-muted-foreground'>
                  {item.title}
                </p>
                <p className='text-2xl font-bold'>{item.value}</p>
                {item.description && (
                  <p
                    className={cn(
                      'text-xs',
                      item.trend === 'up' && 'text-green-600',
                      item.trend === 'down' && 'text-red-600',
                      item.trend === 'neutral' && 'text-stone-500',
                      !item.trend && 'text-muted-foreground',
                    )}
                  >
                    {item.trend === 'up' && '↑ '}
                    {item.trend === 'down' && '↓ '}
                    {item.description}
                  </p>
                )}
              </div>
              {item.icon && (
                <div className='rounded-full bg-orange-100 p-3 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'>
                  {item.icon}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
