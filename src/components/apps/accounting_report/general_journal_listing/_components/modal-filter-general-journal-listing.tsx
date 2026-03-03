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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  status: 'draft' | 'posted' | 'void' | 'all';
  currencyCode?: string;
}

interface ModalFilterGeneralJournalUmumProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const QUICK_FILTERS = [
  { label: 'Hari Ini', translationKey: 'filter_today', key: 'today' },
  { label: 'Minggu Ini', translationKey: 'filter_week', key: 'week' },
  { label: 'Bulan Ini', translationKey: 'filter_month', key: 'month' },
  {
    label: 'Bulan Lalu',
    translationKey: 'filter_last_month',
    key: 'lastMonth',
  },
  { label: 'Tahun Ini', translationKey: 'filter_year', key: 'year' },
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

const ModalFilterGeneralJournalUmum: React.FC<
  ModalFilterGeneralJournalUmumProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    defaultFilters.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(defaultFilters.endDate);
  const [status, setStatus] = useState<'draft' | 'posted' | 'void' | 'all'>(
    defaultFilters.status || 'all',
  );
  const [currencyCode, setCurrencyCode] = useState(
    defaultFilters.currencyCode || '',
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
      status,
      currencyCode,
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
                {t('filter_parameter') || 'Parameter Filter'}
              </DialogTitle>
              <p className='text-sm font-semibold text-stone-700 dark:text-stone-300 mt-1'>
                {t('general_journal') || 'Jurnal Umum'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-7'>
          {/* Date Range Section */}
          <div>
            <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-4 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label className='text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide block !ml-0 !mb-0'>
                  {t('from_date') || 'Dari Tanggal'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm text-sm font-medium'
                />
              </div>

              <div>
                <Label className='text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide block !ml-0 !mb-0'>
                  {t('to_date') || 'S/d Tanggal'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm text-sm font-medium'
                />
              </div>
            </div>

            {/* Quick Filters */}
            <div className='flex flex-wrap gap-2 mt-3'>
              {QUICK_FILTERS.map(filter => (
                <Button
                  key={filter.key}
                  variant='outline'
                  size='sm'
                  onClick={() => handleApplyQuickFilter(filter.key)}
                  className='text-xs font-semibold h-8 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-600 hover:bg-stone-100 dark:hover:bg-stone-700 hover:text-primary'
                >
                  {t(filter.translationKey) || filter.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Additional Filters */}
          <div>
            <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-4 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <Filter className='h-4 w-4 text-primary' />
              {t('additional_filters') || 'Filter Tambahan'}
            </h3>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              {/* Status Filter */}
              <div>
                <Label className='text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide block !ml-0 !mb-0'>
                  {t('status') || 'Status'}
                </Label>
                <Select
                  value={status}
                  onValueChange={val =>
                    setStatus(val as 'draft' | 'posted' | 'void' | 'all')
                  }
                >
                  <SelectTrigger className='w-full h-10 mt-2 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100'>
                    <SelectValue placeholder={t('select_status')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>
                      {t('all_status') || 'Semua Status'}
                    </SelectItem>
                    <SelectItem value='posted'>
                      {t('posted') || 'Posted'}
                    </SelectItem>
                    <SelectItem value='draft'>
                      {t('draft') || 'Draft'}
                    </SelectItem>
                    <SelectItem value='void'>{t('void') || 'Void'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className='text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide block !ml-0 !mb-0'>
                  {t('currency') || 'Mata Uang'}
                </Label>
                <Select value={currencyCode} onValueChange={setCurrencyCode}>
                  <SelectTrigger className='w-full h-10 mt-2 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100'>
                    <SelectValue
                      placeholder={t('all_currencies') || 'Semua Mata Uang'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all_currencies'>
                      {t('all_currencies') || 'Semua Mata Uang'}
                    </SelectItem>
                    <SelectItem value='IDR'>IDR - Rupiah</SelectItem>
                    <SelectItem value='USD'>USD - US Dollar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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

export default ModalFilterGeneralJournalUmum;
