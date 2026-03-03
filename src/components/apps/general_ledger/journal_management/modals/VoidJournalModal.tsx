'use client';

import { AlertCircle, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type GLJournalVoucher,
  useVoidJournalVoucher,
} from '@/hooks/general_ledger/new/journal';

import { Button } from '@/components/ui/button';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface VoidJournalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  journals: GLJournalVoucher[];
  onSuccess?: () => void;
}

export default function VoidJournalModal({
  open,
  onOpenChange,
  journals,
  onSuccess,
}: VoidJournalModalProps) {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  const [reversalDate, setReversalDate] = useState<Date | null>(new Date());
  const voidMutation = useVoidJournalVoucher();

  const isBulk = journals.length > 1;

  const handleConfirm = async () => {
    try {
      if (isBulk) {
        // Bulk void
        const ids = journals.map(j => j.id);
        for (const id of ids) {
          await voidMutation.mutateAsync(id);
        }
      } else {
        // Single void
        await voidMutation.mutateAsync(journals[0].id);
      }
      onSuccess?.();
      onOpenChange(false);
      setReason('');
      setReversalDate(new Date());
    } catch {
      // Error toast is handled by the hook
    }
  };

  const isLoading = voidMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md p-6'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30'>
              <Trash2 className='h-5 w-5 text-red-600 dark:text-red-400' />
            </div>
            <div>
              <DialogTitle className='text-xl font-bold text-gray-900 dark:text-gray-50'>
                {isBulk ? t('void_journals') : t('void_journal')}
              </DialogTitle>
              <DialogDescription className='mt-1 text-sm text-gray-500'>
                {isBulk
                  ? t('confirm_void_journals', { count: journals.length })
                  : t('confirm_void_journal_desc', {
                      code: journals[0]?.transaction_number ?? '',
                    })}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='space-y-4 py-2'>
          {/* Warning Alert */}
          <div className='rounded-lg border border-orange-200 bg-orange-50 p-4 dark:border-orange-900/50 dark:bg-orange-900/20'>
            <div className='flex items-start gap-3'>
              <AlertCircle className='mt-0.5 h-4 w-4 text-orange-600 dark:text-orange-400' />
              <div className='text-sm text-orange-800 dark:text-orange-200'>
                <p className='font-bold'>{t('warning')}</p>
                <p className='mt-1 opacity-90'>{t('void_warning')}</p>
              </div>
            </div>
          </div>

          <div className='space-y-3'>
            {/* Reversal Date */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='reversal-date'
                className='text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300'
              >
                {t('reversal_date')} <span className='text-red-500'>*</span>
              </Label>
              <DatePickerInput
                value={reversalDate}
                onChange={setReversalDate}
                className='h-10 w-full border-stone-200 font-medium focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900'
              />
            </div>

            {/* Optional Reason */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='void-reason'
                className='text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300'
              >
                {t('voiding_reason')}
              </Label>
              <Textarea
                id='void-reason'
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder={t('enter_reason_optional')}
                rows={3}
                className='min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50'
              />
            </div>
          </div>
        </div>

        <DialogFooter className='gap-2 sm:gap-0'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className='h-10 font-semibold'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isLoading}
            className='h-10 bg-red-600 font-semibold text-white hover:bg-red-700 shadow-sm'
          >
            {isLoading
              ? t('voiding')
              : isBulk
                ? t('void_count', { count: journals.length })
                : t('void')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
