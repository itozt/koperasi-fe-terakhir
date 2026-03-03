'use client';

import { CalendarIcon, Filter } from 'lucide-react';
import React, { useState } from 'react';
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

export interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  accountIds: string[];
  includeZeroBalance?: boolean;
}

interface ModalFilterAccountJournalDetailProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const ModalFilterAccountJournalDetail: React.FC<
  ModalFilterAccountJournalDetailProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    defaultFilters.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(defaultFilters.endDate);
  const [accountIds, setAccountIds] = useState<string[]>(
    defaultFilters.accountIds || [],
  );

  const [includeZeroBalance, setIncludeZeroBalance] = useState<boolean>(
    defaultFilters.includeZeroBalance || false,
  );

  const handleSubmit = () => {
    onApplyFilter({
      startDate,
      endDate,
      accountIds,
      includeZeroBalance,
    });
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
                {t('filter_parameter') || 'Parameter Laporan'}
              </DialogTitle>
              <p className='text-sm font-medium text-muted-foreground mt-1'>
                {t('account_journal_detail') || 'Rincian Jurnal Akun'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-7'>
          {/* Date Range Section */}
          <div>
            <h3 className='text-sm font-bold text-foreground flex items-center gap-2 mb-4 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide block !ml-0 !mb-0'>
                  {t('from_date') || 'Dari Tanggal'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm text-sm'
                />
              </div>

              <div>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide block !ml-0 !mb-0'>
                  {t('to_date') || 'S/d Tanggal'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='w-full h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm text-sm'
                />
              </div>
            </div>
          </div>

          {/* Account Filter Section */}
          <div>
            <h3 className='text-sm font-bold text-foreground flex items-center gap-2 mb-4 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <Filter className='h-4 w-4 text-primary' />
              {t('filter_account') || 'Filter Akun'}
            </h3>

            <div>
              <Label className='text-xs font-semibold text-foreground uppercase tracking-wide block !ml-0 !mb-0'>
                {t('select_accounts') || 'Pilih Akun'}
              </Label>
              <div className='mt-2 mb-2'>
                <CoaMultiCombobox
                  value={accountIds}
                  onChange={setAccountIds}
                  valueKey='id'
                  placeholder={t('select_coa_accounts') || 'Pilih akun...'}
                  className='w-full h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900'
                />
                <p className='text-xs text-muted-foreground mt-1 ml-1'>
                  {t('leave_empty_for_all') ||
                    'Kosongkan untuk menampilkan semua akun'}
                </p>
              </div>

              <div className='flex items-center space-x-2 mt-4 p-3 rounded-md bg-stone-50 dark:bg-stone-900/50 border border-stone-200 dark:border-stone-800'>
                <Checkbox
                  id='includeZeroBalance'
                  checked={includeZeroBalance}
                  onCheckedChange={checked =>
                    setIncludeZeroBalance(checked as boolean)
                  }
                />
                <div className='grid gap-1.5 leading-none'>
                  <label
                    htmlFor='includeZeroBalance'
                    className='text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer text-stone-700 dark:text-stone-300'
                  >
                    {t('show_zero_balance_accounts') ||
                      'Tampilkan Akun Saldo 0'}
                  </label>
                  <p className='text-[0.8rem] text-muted-foreground'>
                    {t('show_zero_balance_desc') ||
                      'Menampilkan akun yang tidak memiliki mutasi dan saldo akhir 0'}
                  </p>
                </div>
              </div>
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

export default ModalFilterAccountJournalDetail;
