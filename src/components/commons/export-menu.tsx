'use client';

import { Download, FileDown, Printer } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// ============================================================================
// TYPES
// ============================================================================

interface ExportMenuProps {
  onExportCSV: () => void;
  printUrl: string;
  className?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function ExportMenu({
  onExportCSV,
  printUrl,
  className,
}: ExportMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className={`h-9 border-stone-300 bg-white text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100 px-2 sm:px-3 ${className || ''}`}
        >
          <Download className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('export')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuItem
          onClick={onExportCSV}
          className='text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
        >
          <FileDown className='mr-2 h-4 w-4' />
          {t('csv_format')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => window.open(printUrl, '_blank')}
          className='text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
        >
          <Printer className='mr-2 h-4 w-4' />
          {t('print_report')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
