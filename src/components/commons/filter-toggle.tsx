'use client';

import {
  Ban,
  CheckCircle,
  CircleCheck,
  Filter,
  ShieldAlert,
  Trash,
  XCircle,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type FilterOption =
  | 'active'
  | 'all'
  | 'deleted'
  | 'non_active'
  | 'draft'
  | 'posted'
  | 'void';

export interface FilterToggleProps {
  filterMode: FilterOption;
  onChange: (value: FilterOption) => void;
  options?: FilterOption[];
}

export function FilterToggle({
  filterMode,
  onChange,
  options = ['active', 'non_active', 'all', 'deleted'],
}: FilterToggleProps) {
  const { t } = useTranslation();

  const labels: Record<FilterOption, string> = {
    active: t('active'),
    non_active: t('suspended'),
    all: t('all_items'),
    deleted: t('only_deleted'),
    draft: t('draft'),
    posted: t('posted'),
    void: t('void'),
  };

  const icons: Record<FilterOption, React.ReactNode> = {
    active: (
      <CircleCheck className='mr-2 h-4 w-4 text-green-600 dark:text-green-400' />
    ),
    non_active: (
      <Ban className='mr-2 h-4 w-4 text-orange-600 dark:text-orange-400' />
    ),
    all: <Filter className='mr-2 h-4 w-4 text-blue-600 dark:text-blue-400' />,
    deleted: <Trash className='mr-2 h-4 w-4 text-red-600 dark:text-red-400' />,
    draft: (
      <ShieldAlert className='mr-2 h-4 w-4 text-stone-500 dark:text-stone-400' />
    ),
    posted: (
      <CheckCircle className='mr-2 h-4 w-4 text-green-600 dark:text-green-400' />
    ),
    void: <XCircle className='mr-2 h-4 w-4 text-red-600 dark:text-red-400' />,
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='h-9 min-w-[140px] justify-between border-dashed border-stone-300 bg-white px-3 text-xs font-medium text-stone-700 shadow-sm hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
        >
          <div className='flex items-center gap-2'>
            {icons[filterMode]}
            <span>{labels[filterMode]}</span>
          </div>
          <Filter className='ml-2 h-3.5 w-3.5 text-stone-400' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-56 p-1'>
        <DropdownMenuLabel className='px-2 py-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400'>
          {t('filter_by_status')}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className='-mx-1 my-1 border-stone-200 dark:border-stone-800' />

        {options.map((option, index) => {
          // Add separator before 'deleted' if it's not the first item
          if (option === 'deleted' && index > 0) {
            return (
              <React.Fragment key={option}>
                <DropdownMenuSeparator className='-mx-1 my-1 border-stone-200 dark:border-stone-800' />
                <DropdownMenuItem
                  onClick={() => onChange(option)}
                  className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 focus:bg-red-50 dark:focus:bg-red-900/10'
                >
                  {icons[option]}
                  {labels[option]}
                  {filterMode === option && (
                    <CircleCheck className='ml-auto h-4 w-4' />
                  )}
                </DropdownMenuItem>
              </React.Fragment>
            );
          }

          return (
            <DropdownMenuItem
              key={option}
              onClick={() => onChange(option)}
              className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium text-stone-700 dark:text-stone-200 focus:bg-stone-100 dark:focus:bg-stone-800'
            >
              {icons[option]}
              {labels[option]}
              {filterMode === option && (
                <CircleCheck className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
