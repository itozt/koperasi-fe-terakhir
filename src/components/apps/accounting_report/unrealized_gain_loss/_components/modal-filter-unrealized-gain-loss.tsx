'use client';
import { CalendarIcon, Filter } from 'lucide-react';
import React, { useCallback, useState } from 'react';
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

interface FilterParams {
  startPeriod: Date | null;
  endPeriod: Date | null;
  currencyCode: string;
}

interface ModalFilterUnrealizedGainLossProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const QUICK_FILTERS = [
  { label: 'Bulan Ini', key: 'month' },
  { label: 'Bulan Lalu', key: 'lastMonth' },
  { label: 'Tahun Ini', key: 'year' },
  { label: 'Tahun Lalu', key: 'lastYear' },
];

const getDateRange = (key: string): { start: Date; end: Date } | null => {
  const today = new Date();
  const end = new Date(today);

  switch (key) {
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
    case 'lastYear': {
      const start = new Date(today.getFullYear() - 1, 0, 1);
      const end = new Date(today.getFullYear() - 1, 11, 31);
      return { start, end };
    }
    default:
      return null;
  }
};

const ModalFilterUnrealizedGainLoss: React.FC<
  ModalFilterUnrealizedGainLossProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [startPeriod, setStartPeriod] = useState<Date | null>(
    defaultFilters.startPeriod,
  );
  const [endPeriod, setEndPeriod] = useState<Date | null>(
    defaultFilters.endPeriod,
  );

  const handleApplyQuickFilter = useCallback((key: string) => {
    const range = getDateRange(key);
    if (range) {
      setStartPeriod(range.start);
      setEndPeriod(range.end);
    }
  }, []);

  const handleSubmit = () => {
    onApplyFilter({
      startPeriod,
      endPeriod,
      currencyCode: defaultFilters.currencyCode,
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
              <DialogTitle className='text-2xl font-extrabold text-primary tracking-tight'>
                {t('unrealized_gain_loss') || 'Laba/Rugi Tidak Terealisasi'}
              </DialogTitle>
              <p className='text-sm font-medium text-muted-foreground mt-1'>
                {t('filter_report_parameters') ||
                  'Atur parameter laporan sesuai kebutuhan'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-8'>
          {/* Period Range Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_range') || 'Periode'}
            </h3>

            <div className='grid grid-cols-2 gap-5'>
              {/* Start Period */}
              <div className='space-y-2'>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide'>
                  {t('from_period') || 'Dari Periode'}
                </Label>
                <DatePickerInput
                  value={startPeriod}
                  onChange={setStartPeriod}
                  placeholder={t('select_period') || 'Pilih periode'}
                  className='w-full h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
                />
              </div>

              {/* End Period */}
              <div className='space-y-2'>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide'>
                  {t('to_period') || 'S/d Periode'}
                </Label>
                <DatePickerInput
                  value={endPeriod}
                  onChange={setEndPeriod}
                  placeholder={t('select_period') || 'Pilih periode'}
                  className='w-full h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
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
        </div>

        <DialogFooter className='p-6 pt-2 gap-3'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            className='h-11 px-8 font-semibold text-muted-foreground hover:text-foreground border-slate-200 bg-white'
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

export default ModalFilterUnrealizedGainLoss;
