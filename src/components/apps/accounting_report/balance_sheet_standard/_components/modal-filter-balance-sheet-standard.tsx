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

export interface BalanceSheetFilterParams {
  asOfDate: Date | null;
  branchId?: number | null;
  showZeroBalance?: boolean;
  showTotalsOnly?: boolean;
}

interface ModalFilterBalanceSheetStandardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (params: BalanceSheetFilterParams) => void;
  initialParams?: BalanceSheetFilterParams;
}

const QUICK_FILTERS = [
  { label: 'Hari Ini', key: 'today' },
  { label: 'Akhir Bulan Ini', key: 'end_of_month' },
  { label: 'Akhir Bulan Lalu', key: 'end_of_last_month' },
  { label: 'Akhir Tahun Ini', key: 'end_of_year' },
];

const getAsOfDate = (key: string): Date | null => {
  const today = new Date();

  switch (key) {
    case 'today':
      return new Date(today);
    case 'end_of_month': {
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return endOfMonth;
    }
    case 'end_of_last_month': {
      const endOfLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      return endOfLastMonth;
    }
    case 'end_of_year': {
      const endOfYear = new Date(today.getFullYear(), 11, 31);
      return endOfYear;
    }
    default:
      return null;
  }
};

export function ModalFilterBalanceSheetStandard({
  open,
  onOpenChange,
  onApply,
  initialParams,
}: ModalFilterBalanceSheetStandardProps) {
  const { t } = useTranslation();
  const [asOfDate, setAsOfDate] = useState<Date | null>(
    initialParams?.asOfDate || null,
  );
  const [showZeroBalance, setShowZeroBalance] = useState(
    initialParams?.showZeroBalance ?? false,
  );
  const [showTotalsOnly, setShowTotalsOnly] = useState(
    initialParams?.showTotalsOnly ?? false,
  );

  const handleQuickFilter = (key: string) => {
    const date = getAsOfDate(key);
    if (date) {
      setAsOfDate(date);
    }
  };

  const handleApply = () => {
    onApply({
      asOfDate,
      branchId: initialParams?.branchId,
      showZeroBalance,
      showTotalsOnly,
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
                {t('balance_sheet_standard') || 'Neraca Standar'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-8'>
          {/* Date Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('as_of_date') || 'Per Tanggal'}
            </h3>

            <div className='space-y-2.5'>
              <Label className='text-sm font-semibold text-foreground'>
                {t('select_date') || 'Pilih Tanggal'}
              </Label>
              <DatePickerInput
                value={asOfDate}
                onChange={setAsOfDate}
                placeholder={t('select_date') || 'Pilih tanggal'}
                className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500'
              />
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
              <p className='text-xs text-muted-foreground pl-6 mt-1 mb-3'>
                {t('show_totals_only_note') ||
                  'Catatan: Hanya menampilkan total per kategori jika dicentang'}
              </p>

              <div className='flex items-center space-x-2'>
                <Checkbox
                  id='show-zero-balance'
                  checked={showZeroBalance}
                  onCheckedChange={checked =>
                    setShowZeroBalance(checked as boolean)
                  }
                />
                <Label
                  htmlFor='show-zero-balance'
                  className='text-sm font-normal cursor-pointer !mb-0 text-stone-700 dark:text-stone-300'
                >
                  {t('show_zero_balance') || 'Tampilkan Akun dengan Saldo Nol'}
                </Label>
              </div>
              <p className='text-xs text-muted-foreground pl-6 mt-1'>
                {t('show_zero_balance_note') ||
                  'Catatan: Akun dengan saldo 0 akan ditampilkan jika dicentang'}
              </p>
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
            disabled={!asOfDate}
            className='h-11 px-8 font-bold bg-primary hover:bg-primary/90 shadow-md text-white transition-all hover:scale-[1.02] active:scale-[0.98]'
          >
            {t('show_report') || 'Tampilkan Laporan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
