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

export interface FilterParams {
  asOfDate: Date | null;
  showZeroBalance: boolean;
  groupByAccountType: boolean;
}

interface ModalFilterTrialBalanceDetailProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const ModalFilterTrialBalanceDetail: React.FC<
  ModalFilterTrialBalanceDetailProps
> = ({ open, onOpenChange, onApplyFilter, defaultFilters }) => {
  const { t } = useTranslation();
  const [asOfDate, setAsOfDate] = useState<Date | null>(
    defaultFilters.asOfDate,
  );
  const [showZeroBalance, setShowZeroBalance] = useState(
    defaultFilters.showZeroBalance,
  );
  const [groupByAccountType, setGroupByAccountType] = useState(
    defaultFilters.groupByAccountType,
  );

  const handleSubmit = () => {
    onApplyFilter({
      asOfDate,
      showZeroBalance,
      groupByAccountType,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md max-h-[90vh] overflow-y-auto p-0 gap-0'>
        <DialogHeader className='px-6 py-5 border-b bg-stone-50 dark:bg-stone-900/50'>
          <div className='flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-sm'>
              <Filter className='h-6 w-6 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-extrabold text-primary tracking-tight'>
                {t('filter_parameter') || 'Parameter Filter'}
              </DialogTitle>
              <p className='text-sm font-medium text-muted-foreground mt-1'>
                {t('trial_balance') || 'Neraca Percobaan'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-7'>
          {/* Date Section */}
          <div>
            <h3 className='text-sm font-bold text-foreground flex items-center gap-2 mb-4 pb-2 border-b border-stone-200 dark:border-stone-700'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('as_of_date') || 'Per Tanggal'}
            </h3>

            <div>
              <Label className='text-xs font-semibold text-foreground uppercase tracking-wide block !ml-0 !mb-0'>
                {t('as_of_date') || 'Per Tanggal'}
              </Label>
              <DatePickerInput
                value={asOfDate}
                onChange={setAsOfDate}
                placeholder={t('select_date') || 'Pilih tanggal'}
                className='w-full mt-2 h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm text-sm'
              />
            </div>
          </div>

          {/* Display Options Section */}
          <div className='rounded-xl bg-gradient-to-br from-stone-50 to-stone-100 dark:from-stone-900/40 dark:to-stone-900/60 p-4 border border-stone-200 dark:border-stone-700'>
            <h3 className='text-sm font-bold text-foreground mb-3 flex items-center gap-2'>
              <div className='h-1.5 w-1.5 rounded-full bg-primary'></div>
              {t('display_options') || 'Opsi Tampilan'}
            </h3>
            <div className='space-y-3 ml-1'>
              <div className='flex items-center gap-3'>
                <Checkbox
                  id='show-zero-balance'
                  checked={showZeroBalance}
                  onCheckedChange={checked =>
                    setShowZeroBalance(checked as boolean)
                  }
                  className='border-stone-300 dark:border-stone-600 w-4 h-4 rounded cursor-pointer'
                />
                <Label
                  htmlFor='show-zero-balance'
                  className='text-sm font-medium cursor-pointer text-foreground !ml-0 !mb-0'
                >
                  {t('show_zero_balance') || 'Tampilkan dengan Saldo Nol'}
                </Label>
              </div>

              <div className='flex items-center gap-3'>
                <Checkbox
                  id='group-by-account-type'
                  checked={groupByAccountType}
                  onCheckedChange={checked =>
                    setGroupByAccountType(checked as boolean)
                  }
                  className='border-stone-300 dark:border-stone-600 w-4 h-4 rounded cursor-pointer'
                />
                <Label
                  htmlFor='group-by-account-type'
                  className='text-sm font-medium cursor-pointer text-foreground !ml-0 !mb-0'
                >
                  {t('group_by_account_type') || 'Kelompokkan per Tipe Akun'}
                </Label>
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

export default ModalFilterTrialBalanceDetail;
