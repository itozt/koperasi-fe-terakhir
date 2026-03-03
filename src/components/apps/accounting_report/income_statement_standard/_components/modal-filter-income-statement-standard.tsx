'use client';

import { CalendarIcon, Filter } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export interface IncomeStatementFilterParams {
  startDate: Date | null;
  endDate: Date | null;
  branchId?: number | null;
  showTotalsOnly?: boolean;
  showZeroBalance?: boolean;
}

interface ModalFilterIncomeStatementStandardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (params: IncomeStatementFilterParams) => void;
  initialParams?: IncomeStatementFilterParams;
}

const QUICK_FILTERS = [
  { label: 'Hari Ini', key: 'today' },
  { label: 'Minggu Ini', key: 'week' },
  { label: 'Bulan Ini', key: 'month' },
  { label: 'Bulan Lalu', key: 'last_month' },
  { label: 'Tahun Ini', key: 'year' },
];

const getDateRange = (key: string): { start: Date; end: Date } | null => {
  const today = new Date();
  const end = new Date(today);

  switch (key) {
    case 'today':
      return { start: new Date(today), end };
    case 'week': {
      const start = new Date(today);
      start.setDate(today.getDate() - today.getDay());
      return { start, end };
    }
    case 'month': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { start, end };
    }
    case 'last_month': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const endLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      return { start, end: endLastMonth };
    }
    case 'year': {
      const start = new Date(today.getFullYear(), 0, 1);
      return { start, end };
    }
    default:
      return null;
  }
};

export function ModalFilterIncomeStatementStandard({
  open,
  onOpenChange,
  onApply,
  initialParams,
}: ModalFilterIncomeStatementStandardProps) {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    initialParams?.startDate || null,
  );
  const [endDate, setEndDate] = useState<Date | null>(
    initialParams?.endDate || null,
  );
  const [showTotalsOnly, setShowTotalsOnly] = useState(
    initialParams?.showTotalsOnly ?? false,
  );
  const [showZeroBalance, setShowZeroBalance] = useState(
    initialParams?.showZeroBalance ?? false,
  );

  const handleQuickFilter = (key: string) => {
    const range = getDateRange(key);
    if (range) {
      setStartDate(range.start);
      setEndDate(range.end);
    }
  };

  const handleApply = () => {
    onApply({
      startDate,
      endDate,
      showTotalsOnly,
      showZeroBalance,
    });
    onOpenChange(false);
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0'>
        <DialogHeader className='px-6 py-5 border-b bg-stone-50 dark:bg-stone-900/50'>
          <div className='flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-sm'>
              <Filter className='h-6 w-6 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-extrabold text-primary tracking-tight'>
                {t('parameter_report') || 'Parameter Laporan'}
              </DialogTitle>
              <p className='text-sm font-medium text-muted-foreground mt-1'>
                {t('income_statement_standard') || 'Laba/Rugi Standar'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-8'>
          {/* Date Range Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-5'>
              {/* Start Date */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('from_date') || 'Dari Tanggal'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500'
                />
              </div>

              {/* End Date */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('to_date') || 'S/d Tanggal'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500'
                />
              </div>
            </div>

            {/* Quick Filter Chips */}
            <div className='flex flex-wrap gap-2'>
              {QUICK_FILTERS.map(filter => (
                <button
                  key={filter.key}
                  onClick={() => handleQuickFilter(filter.key)}
                  className='inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shadow-sm'
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Display Options Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <Filter className='h-4 w-4 text-primary' />
              {t('display_options') || 'Opsi Tampilan'}
            </h3>

            <div className='space-y-3'>
              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='show-totals-only'
                  checked={showTotalsOnly}
                  onCheckedChange={checked =>
                    setShowTotalsOnly(checked as boolean)
                  }
                />
                <Label
                  htmlFor='show-totals-only'
                  className='text-sm font-normal cursor-pointer !mb-0 text-stone-700 dark:text-stone-300'
                >
                  {t('show_totals_only') || 'Hanya Tampilkan Total'}
                </Label>
              </div>

              <div className='flex items-center space-x-2 opacity-50 cursor-not-allowed'>
                <Checkbox
                  id='show-zero-balance'
                  checked={showZeroBalance}
                  onCheckedChange={checked =>
                    setShowZeroBalance(checked as boolean)
                  }
                  disabled
                />
                <Label
                  htmlFor='show-zero-balance'
                  className='text-sm font-normal !mb-0 text-stone-500 dark:text-stone-500'
                >
                  {t('show_zero_balance') || 'Tampilkan data dengan Saldo Nol'}
                  <span className='ml-2 text-xs italic'>
                    (Backend sudah filter saldo 0)
                  </span>
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className='p-6 pt-2 gap-3'>
          <Button
            variant='outline'
            onClick={handleCancel}
            className='h-11 px-8 font-semibold text-muted-foreground hover:text-foreground border-slate-200 bg-white'
          >
            {t('cancel') || 'Batal'}
          </Button>
          <Button
            onClick={handleApply}
            disabled={!startDate || !endDate}
            className='h-11 px-8 font-bold bg-primary hover:bg-primary/90 shadow-md text-white transition-all hover:scale-[1.02] active:scale-[0.98]'
          >
            {t('show_report') || 'Tampilkan Laporan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
