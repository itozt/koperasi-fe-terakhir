'use client';
import { CalendarIcon, Filter } from 'lucide-react';
import React, { useCallback, useState } from 'react';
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

export interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  includeZeroBalance: boolean;
}

interface ModalFilterRealizedGainLossProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const QUICK_FILTERS = [
  { label: 'Hari Ini', key: 'today' },
  { label: 'Minggu Ini', key: 'week' },
  { label: 'Bulan Ini', key: 'month' },
  { label: 'Bulan Lalu', key: 'lastMonth' },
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
    case 'lastMonth': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = new Date(today.getFullYear(), today.getMonth(), 0);
      return { start, end };
    }
    case 'year': {
      const start = new Date(today.getFullYear(), 0, 1);
      return { start, end };
    }
    default:
      return null;
  }
};

const ModalFilterRealizedGainLoss: React.FC<
  ModalFilterRealizedGainLossProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    defaultFilters.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(defaultFilters.endDate);
  const [includeZeroBalance, setIncludeZeroBalance] = useState(
    defaultFilters.includeZeroBalance,
  );

  const handleApplyQuickFilter = useCallback((key: string) => {
    const range = getDateRange(key);
    if (range) {
      setStartDate(range.start);
      setEndDate(range.end);
    }
  }, []);

  const handleSubmit = () => {
    onApplyFilter({
      startDate,
      endDate,
      includeZeroBalance,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-xl max-h-[90vh] overflow-y-auto p-0 gap-0'>
        <DialogHeader className='px-6 py-5 border-b bg-stone-50 dark:bg-stone-900/50'>
          <div className='flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-sm'>
              <Filter className='h-6 w-6 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight'>
                {t('realized_gain_loss') || 'Laba/Rugi Terealisasi'}
              </DialogTitle>
              <p className='text-sm font-semibold text-stone-700 dark:text-stone-300 mt-1'>
                {t('filter_report_parameters') ||
                  'Atur parameter laporan sesuai kebutuhan'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-8'>
          {/* Date Range Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-5'>
              {/* Start Date */}
              <div className='space-y-2'>
                <Label className='text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide'>
                  {t('from_date') || 'Dari Tanggal'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm font-medium'
                />
              </div>

              {/* End Date */}
              <div className='space-y-2'>
                <Label className='text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide'>
                  {t('to_date') || 'S/d Tanggal'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm font-medium'
                />
              </div>
            </div>

            {/* Quick Filter Buttons */}
            <div className='flex flex-wrap gap-2'>
              {QUICK_FILTERS.map(filter => (
                <Button
                  key={filter.key}
                  variant='outline'
                  size='sm'
                  onClick={() => handleApplyQuickFilter(filter.key)}
                  className='text-xs font-semibold h-8 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-600 hover:bg-stone-100 dark:hover:bg-stone-700 hover:text-primary'
                >
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Display Options Section */}
          <div className='rounded-xl bg-gradient-to-br from-stone-50 to-stone-100 dark:from-stone-900/40 dark:to-stone-900/60 p-4 border border-stone-200 dark:border-stone-700'>
            <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 mb-3 flex items-center gap-2'>
              <div className='h-1.5 w-1.5 rounded-full bg-primary'></div>
              {t('display_options') || 'Opsi Tampilan'}
            </h3>
            <div className='flex items-center gap-3 ml-1'>
              <Checkbox
                id='include-zero-balance'
                checked={includeZeroBalance}
                onCheckedChange={checked =>
                  setIncludeZeroBalance(checked as boolean)
                }
                className='border-stone-300 dark:border-stone-600 w-4 h-4 rounded cursor-pointer'
              />
              <Label
                htmlFor='include-zero-balance'
                className='text-sm font-medium cursor-pointer text-stone-900 dark:text-stone-100 !ml-0 !mb-0'
              >
                {t('include_zero_balance') || 'Tampilkan Saldo Nol'}
              </Label>
            </div>
          </div>
        </div>

        <DialogFooter className='p-6 pt-2 gap-3'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            className='h-11 px-8 font-bold text-stone-600 hover:text-stone-900 border-slate-300 bg-white hover:bg-stone-100'
          >
            {t('cancel') || 'Batal'}
          </Button>
          <Button
            onClick={handleSubmit}
            className='h-11 px-8 font-bold bg-primary hover:bg-primary/90 shadow-md text-white transition-all hover:scale-[1.02] active:scale-[0.98]'
          >
            {t('show_report') || 'Tampilkan Laporan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModalFilterRealizedGainLoss;
