'use client';

import {
  endOfMonth,
  endOfYear,
  startOfMonth,
  startOfYear,
  subMonths,
} from 'date-fns';
import { CalendarIcon, Filter } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export interface CashFlowDirectFilterParams {
  startDate: Date | null;
  endDate: Date | null;
  branchId?: number | null;
}

interface ModalFilterCashFlowDirectProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (params: CashFlowDirectFilterParams) => void;
  initialParams: CashFlowDirectFilterParams;
}

const QUICK_FILTERS = [
  { label: 'Hari Ini', key: 'today' },
  { label: 'Minggu Ini', key: 'this_week' },
  { label: 'Bulan Ini', key: 'this_month' },
  { label: 'Bulan Lalu', key: 'last_month' },
  { label: 'Tahun Ini', key: 'this_year' },
];

export const ModalFilterCashFlowDirect: React.FC<
  ModalFilterCashFlowDirectProps
> = ({ open, onOpenChange, onApply, initialParams }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    initialParams.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(initialParams.endDate);

  const getDateRange = (
    key: string,
  ): { start: Date; end: Date } | undefined => {
    const now = new Date();

    switch (key) {
      case 'today':
        return { start: now, end: now };
      case 'this_week': {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        return { start: startOfWeek, end: now };
      }
      case 'this_month':
        return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'last_month': {
        const lastMonth = subMonths(now, 1);
        return {
          start: startOfMonth(lastMonth),
          end: endOfMonth(lastMonth),
        };
      }
      case 'this_year':
        return { start: startOfYear(now), end: endOfYear(now) };
      default:
        return undefined;
    }
  };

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
      branchId: initialParams.branchId,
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
                {t('cash_flow_direct') || 'Arus Kas (Langsung)'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-8'>
          {/* Date Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('date_range') || 'Rentang Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('from_period') || 'Dari Periode'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_start_date') || 'Pilih tanggal mulai'}
                  className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500'
                />
              </div>
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('to_period') || 's/d Periode'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_end_date') || 'Pilih tanggal akhir'}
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

          {/* Info Section */}
          <div className='space-y-2 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg'>
            <p className='text-sm font-semibold text-blue-900 dark:text-blue-100'>
              ℹ️ {t('cash_flow_info') || 'Informasi Laporan Arus Kas'}
            </p>
            <p className='text-xs text-blue-700 dark:text-blue-300'>
              {t('cash_flow_info_desc') ||
                'Laporan ini menampilkan total kas bersih per kategori (Operasi, Investasi, Pendanaan). Untuk melihat detail transaksi per baris, gunakan laporan Buku Kas.'}
            </p>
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
};
