'use client';

import { CalendarIcon, Filter, X } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CoaCombobox } from '@/components/apps/general_ledger/coa/CoaCombobox';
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
  accountId?: number | null;
  includeZeroBalance?: boolean;
  includeChildAccounts?: boolean;
}

interface ModalFilterGeneralLedgerSummaryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const ModalFilterGeneralLedgerSummary: React.FC<
  ModalFilterGeneralLedgerSummaryProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    defaultFilters.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(defaultFilters.endDate);
  const [selectedAccountId, setSelectedAccountId] = useState<number | null>(
    defaultFilters.accountId || null,
  );
  const [includeZeroBalance, setIncludeZeroBalance] = useState<boolean>(
    defaultFilters.includeZeroBalance || false,
  );
  const [includeChildAccounts, setIncludeChildAccounts] = useState<boolean>(
    defaultFilters.includeChildAccounts !== undefined
      ? defaultFilters.includeChildAccounts
      : true,
  );

  const handleSubmit = () => {
    onApplyFilter({
      startDate,
      endDate,
      accountId: selectedAccountId,
      includeZeroBalance,
      includeChildAccounts,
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
                {t('general_ledger_summary') || 'Ringkasan Buku Besar'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-7'>
          {/* Date Range Section */}
          <div>
            <h3 className='text-sm font-bold text-foreground flex items-center gap-2 mb-3 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide  block !ml-0 !mb-1'>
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
                <Label className='text-xs font-semibold text-foreground uppercase tracking-wide  block !ml-0 !mb-1'>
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
            <h3 className='text-sm font-bold text-foreground flex items-center gap-2 mb-3 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <Filter className='h-4 w-4 text-primary' />
              {t('filter_account') || 'Filter Akun'}
            </h3>

            <div>
              <Label className='text-xs font-semibold text-foreground uppercase tracking-wide block !ml-0 !mb-2'>
                {t('select_account') || 'Pilih Akun (Kosongkan untuk Semua)'}
              </Label>
              <div className='mt-1 mb-2 flex gap-2'>
                <div className='flex-1'>
                  <CoaCombobox
                    value={selectedAccountId}
                    onChange={val => setSelectedAccountId(val)}
                    placeholder={t('select_coa_account') || 'Pilih Akun...'}
                  />
                </div>
                {selectedAccountId && (
                  <Button
                    variant='outline'
                    size='icon'
                    className='shrink-0 text-muted-foreground hover:text-foreground'
                    onClick={() => setSelectedAccountId(null)}
                    title={t('clear_selection') || 'Hapus Pilihan'}
                  >
                    <X className='h-4 w-4' />
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Display Options Section */}
          <div className='rounded-xl bg-gradient-to-br from-stone-50 to-stone-100 dark:from-stone-900/40 dark:to-stone-900/60 p-4 border border-stone-200 dark:border-stone-700'>
            <h3 className='text-sm font-bold text-foreground mb-3 flex items-center gap-2'>
              <div className='h-1.5 w-1.5 rounded-full bg-primary'></div>
              {t('display_options') || 'Opsi Tampilan'}
            </h3>

            <div className='space-y-3'>
              <div className='flex items-center gap-3 ml-1'>
                <Checkbox
                  id='includeChildAccounts'
                  checked={includeChildAccounts}
                  onCheckedChange={checked =>
                    setIncludeChildAccounts(checked as boolean)
                  }
                  className='border-stone-300 dark:border-stone-600 w-4 h-4 rounded cursor-pointer'
                />
                <div className='grid gap-0.5 leading-none'>
                  <Label
                    htmlFor='includeChildAccounts'
                    className='text-sm font-medium cursor-pointer text-foreground'
                  >
                    {t('show_child_accounts') || 'Tampilkan Sub Akun'}
                  </Label>
                  <p className='text-[0.7rem] text-muted-foreground'>
                    {t('show_child_accounts_desc') ||
                      'Menampilkan rincian akun anak dalam hierarki'}
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-3 ml-1'>
                <Checkbox
                  id='show-zero-balance'
                  checked={includeZeroBalance}
                  onCheckedChange={checked =>
                    setIncludeZeroBalance(checked as boolean)
                  }
                  className='border-stone-300 dark:border-stone-600 w-4 h-4 rounded cursor-pointer'
                />
                <div className='grid gap-0.5 leading-none'>
                  <Label
                    htmlFor='show-zero-balance'
                    className='text-sm font-medium cursor-pointer text-foreground'
                  >
                    {t('show_zero_balance') || 'Tampilkan Saldo Nol'}
                  </Label>
                  <p className='text-[0.7rem] text-muted-foreground'>
                    {t('show_zero_balance_desc') ||
                      'Termasuk akun yang tidak memiliki saldo ataupun mutasi'}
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

export default ModalFilterGeneralLedgerSummary;
