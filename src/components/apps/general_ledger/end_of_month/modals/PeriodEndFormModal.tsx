'use client';

import { AxiosError } from 'axios';
import { AlertCircle, CalendarCheck, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useExecutePeriodEnd } from '@/hooks/general_ledger/new/period_end/useExecutePeriodEnd';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { ApiResponse } from '@/helpers/utils/api/core';

// ============================================================================
// TYPES
// ============================================================================

interface PeriodEndFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const MONTHS = [
  { value: 1, label: 'Januari' },
  { value: 2, label: 'Februari' },
  { value: 3, label: 'Maret' },
  { value: 4, label: 'April' },
  { value: 5, label: 'Mei' },
  { value: 6, label: 'Juni' },
  { value: 7, label: 'Juli' },
  { value: 8, label: 'Agustus' },
  { value: 9, label: 'September' },
  { value: 10, label: 'Oktober' },
  { value: 11, label: 'November' },
  { value: 12, label: 'Desember' },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const PeriodEndFormModal: React.FC<PeriodEndFormModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  // Form state
  const [periodMonth, setPeriodMonth] = useState<number>(currentMonth);
  const [periodYear, setPeriodYear] = useState<number>(currentYear);

  const { mutate: executePeriodEnd, isPending } = useExecutePeriodEnd();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    executePeriodEnd(
      {
        period_month: periodMonth,
        period_year: periodYear,
        // options: {}, // Add options if needed
      },
      {
        onSuccess: () => {
          toast.success(t('period_end_created_successfully'));
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (err: Error) => {
          const error = err as AxiosError<ApiResponse<null>>;
          const message =
            error?.response?.data?.message || 'failed_to_create_period_end';
          toast.error(t(message));
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-6'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30'>
              <CalendarCheck className='h-5 w-5 text-orange-600 dark:text-orange-400' />
            </div>
            <DialogTitle className='text-2xl font-bold text-gray-900 dark:text-gray-50'>
              {t('create_period_end')}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form
          id='period-end-form'
          onSubmit={handleSubmit}
          className='flex-1 overflow-y-auto space-y-6 px-1 mt-4'
        >
          {/* Info Alert */}
          <Alert className='border-2 border-blue-500 bg-blue-50 dark:border-blue-600 dark:bg-blue-950/30'>
            <AlertCircle className='h-5 w-5 text-blue-600 dark:text-blue-500' />
            <AlertDescription className='text-sm text-blue-900 dark:text-blue-200'>
              <div className='font-semibold mb-2'>{t('what_will_happen')}</div>
              <ul className='space-y-1 text-sm'>
                <li>• {t('period_end_action_1')}</li>
                <li>• {t('period_end_action_2')}</li>
                <li>• {t('period_end_action_3')}</li>
              </ul>
            </AlertDescription>
          </Alert>

          {/* Period Selection */}
          <div className='rounded-xl border-2 bg-gradient-to-br from-background to-muted/20 p-6 shadow-sm'>
            <div className='mb-4 flex items-center gap-2'>
              <CalendarCheck className='h-5 w-5 text-primary' />
              <Label className='text-base font-bold uppercase tracking-wide text-gray-900 dark:text-gray-100'>
                {t('period')}
                <span className='ml-1 text-red-600'>*</span>
              </Label>
            </div>
            <div className='grid grid-cols-2 gap-6'>
              <div>
                <Label className='mb-2 block text-sm font-bold text-gray-900 dark:text-gray-100'>
                  {t('month')}
                  <span className='ml-1 text-red-600'>*</span>
                </Label>
                <Select
                  value={periodMonth.toString()}
                  onValueChange={val => setPeriodMonth(parseInt(val))}
                >
                  <SelectTrigger className='h-11 border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950'>
                    <SelectValue placeholder={t('select_month')} />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map(month => (
                      <SelectItem
                        key={month.value}
                        value={month.value.toString()}
                      >
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className='mb-2 block text-sm font-bold text-gray-900 dark:text-gray-100'>
                  {t('year')}
                  <span className='ml-1 text-red-600'>*</span>
                </Label>
                <Input
                  type='number'
                  min={2020}
                  max={2100}
                  value={periodYear}
                  onChange={e =>
                    setPeriodYear(parseInt(e.target.value) || currentYear)
                  }
                  className='h-11 font-medium'
                />
              </div>
            </div>
          </div>
        </form>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className='h-11 border-2 px-6 font-semibold'
          >
            {t('cancel')}
          </Button>
          <Button
            type='submit'
            form='period-end-form'
            disabled={isPending}
            className='h-11 bg-orange-600 px-6 font-semibold shadow-md hover:bg-orange-700 hover:shadow-lg'
          >
            {isPending ? (
              <>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('processing')}
              </>
            ) : (
              t('execute_period_end')
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PeriodEndFormModal;
