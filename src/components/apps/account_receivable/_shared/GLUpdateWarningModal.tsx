'use client';

import { AlertTriangle } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface GLUpdateWarningModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  journalCode?: string;
  onProceed?: () => void;
  onCancel?: () => void;
}

const GLUpdateWarningModal: React.FC<GLUpdateWarningModalProps> = ({
  open,
  onOpenChange,
  journalCode,
  onProceed,
  onCancel,
}) => {
  const { t } = useTranslation();

  const handleProceed = () => {
    onProceed?.();
    onOpenChange(false);
  };

  const handleCancel = () => {
    onCancel?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg bg-white dark:bg-stone-950'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/20'>
              <AlertTriangle className='h-6 w-6 text-yellow-600 dark:text-yellow-400' />
            </div>
            <div>
              <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                {t('gl_posting_cannot_be_updated') ||
                  'GL Posting Cannot Be Updated'}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <p className='text-sm text-stone-700 dark:text-stone-300'>
            {t('gl_update_warning_message_1') ||
              'This invoice has already been posted to General Ledger'}
            {journalCode && (
              <span className='ml-1 font-mono font-medium'>
                (Journal: {journalCode})
              </span>
            )}
            .
          </p>

          <div className='rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/10'>
            <h4 className='mb-2 flex items-center gap-2 text-sm font-semibold text-yellow-900 dark:text-yellow-100'>
              <AlertTriangle className='h-4 w-4' />
              {t('limitation') || 'Limitation'}
            </h4>
            <p className='text-sm text-yellow-800 dark:text-yellow-200'>
              {t('gl_update_limitation_message') ||
                'The GL integration does not support updating existing journal entries.'}
            </p>
          </div>

          <div className='space-y-2'>
            <h4 className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
              {t('options') || 'Options'}:
            </h4>
            <div className='space-y-2 rounded-lg bg-stone-50 p-4 dark:bg-stone-900/50'>
              <div className='flex gap-2'>
                <span className='text-green-600 dark:text-green-400'>✅</span>
                <div>
                  <p className='text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {t('update_invoice_data_only') ||
                      'Update invoice data only (AR)'}
                  </p>
                  <p className='text-xs text-stone-600 dark:text-stone-400'>
                    {t('gl_journal_will_remain_unchanged') ||
                      'GL journal will remain unchanged'}
                  </p>
                </div>
              </div>
              <div className='flex gap-2'>
                <span className='text-red-600 dark:text-red-400'>❌</span>
                <div>
                  <p className='text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {t('cancel_update') || 'Cancel update'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className='rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900/50'>
            <p className='text-xs text-stone-600 dark:text-stone-400'>
              <strong>{t('note') || 'Note'}:</strong>{' '}
              {t('gl_correction_note') ||
                'For GL corrections, please contact accounting team to create reversal journal.'}
            </p>
          </div>
        </div>

        <DialogFooter className='gap-2'>
          <Button type='button' variant='outline' onClick={handleCancel}>
            {t('cancel') || 'Cancel'}
          </Button>
          {onProceed && (
            <Button
              type='button'
              onClick={handleProceed}
              className='bg-orange-600 hover:bg-orange-700'
            >
              {t('proceed_with_ar_update') || 'Proceed with AR Update'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GLUpdateWarningModal;
