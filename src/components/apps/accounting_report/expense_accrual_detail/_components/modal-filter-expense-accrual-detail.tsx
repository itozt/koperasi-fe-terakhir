'use client';
import { CalendarIcon, Filter } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CoaMultiCombobox } from '@/components/apps/general_ledger/coa/CoaMultiCombobox';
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

interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  statusFilter: string[];
  accountFilter: string[];
}

interface ModalFilterExpenseAccrualDetailProps {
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

const STATUS_OPTIONS = [
  { value: 'Sedang diproses', label: 'Sedang diproses' },
  { value: 'Sebagian dibayar', label: 'Sebagian dibayar' },
  { value: 'Terbayar', label: 'Terbayar' },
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

const ModalFilterExpenseAccrualDetail: React.FC<
  ModalFilterExpenseAccrualDetailProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    defaultFilters.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(defaultFilters.endDate);
  const [statusFilter, setStatusFilter] = useState<string[]>(
    defaultFilters.statusFilter,
  );
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>(
    defaultFilters.accountFilter || [],
  );

  const handleApplyQuickFilter = useCallback((key: string) => {
    const range = getDateRange(key);
    if (range) {
      setStartDate(range.start);
      setEndDate(range.end);
    }
  }, []);

  const handleStatusToggle = (status: string) => {
    setStatusFilter(prev =>
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status],
    );
  };

  const handleSubmit = () => {
    onApplyFilter({
      startDate,
      endDate,
      statusFilter,
      accountFilter: selectedAccounts,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl max-h-[90vh] p-0 gap-0 flex flex-col'>
        <DialogHeader className='px-6 py-5 border-b bg-stone-50 dark:bg-stone-900/50 shrink-0'>
          <div className='flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-sm'>
              <Filter className='h-6 w-6 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-extrabold text-primary tracking-tight'>
                {t('expense_accrual_detail') || 'Rincian Pencatatan Beban'}
              </DialogTitle>
              <p className='text-sm font-medium text-muted-foreground mt-1'>
                {t('filter_report_parameters') ||
                  'Atur parameter laporan sesuai kebutuhan'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-6 py-6 space-y-8'>
          {/* Date Range Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-5'>
              {/* Start Date */}
              <div className='space-y-2'>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide'>
                  {t('from_date') || 'Dari Tanggal'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
                />
              </div>

              {/* End Date */}
              <div className='space-y-2'>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide'>
                  {t('to_date') || 'S/d Tanggal'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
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

          {/* Account Filter Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <Filter className='h-4 w-4 text-primary' />
              {t('account_filter') || 'Filter Akun Biaya'}
            </h3>

            <div>
              <Label className='text-xs font-semibold text-foreground uppercase tracking-wide block mb-2'>
                {t('select_accounts') || 'Pilih Akun Biaya'}
              </Label>
              <CoaMultiCombobox
                value={selectedAccounts}
                onChange={setSelectedAccounts}
                placeholder={
                  t('select_expense_accounts') || 'Pilih akun biaya (opsional)'
                }
                className='w-full'
              />
              <p className='text-xs text-muted-foreground mt-2'>
                {t('account_filter_help') ||
                  'Kosongkan untuk menampilkan semua akun biaya'}
              </p>
            </div>
          </div>

          {/* Status Filter Section */}
          <div className='space-y-4 rounded-xl bg-stone-50 dark:bg-stone-900/50 p-4 border border-stone-100 dark:border-stone-800'>
            <h3 className='text-sm font-bold text-foreground'>
              {t('payment_status') || 'Status Pembayaran'}
            </h3>
            <div className='grid grid-cols-1 gap-3'>
              {STATUS_OPTIONS.map(option => (
                <div key={option.value} className='flex items-center gap-3'>
                  <Checkbox
                    id={`status-${option.value}`}
                    checked={statusFilter.includes(option.value)}
                    onCheckedChange={() => handleStatusToggle(option.value)}
                    className='border-stone-300 dark:border-stone-600 w-4 h-4 rounded cursor-pointer'
                  />
                  <Label
                    htmlFor={`status-${option.value}`}
                    className='text-sm font-medium cursor-pointer text-foreground !ml-0 !mb-0'
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className='p-6 pt-2 gap-3 shrink-0'>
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

export default ModalFilterExpenseAccrualDetail;
