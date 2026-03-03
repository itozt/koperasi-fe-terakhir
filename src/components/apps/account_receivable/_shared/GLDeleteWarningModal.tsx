'use client';

import { AlertTriangle, XCircle } from 'lucide-react';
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

interface GLDeleteWarningModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceNumber: string;
  journalCode?: string;
  onContactSupport?: () => void;
}

const GLDeleteWarningModal: React.FC<GLDeleteWarningModalProps> = ({
  open,
  onOpenChange,
  invoiceNumber,
  journalCode,
  onContactSupport,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-lg bg-white dark:bg-stone-950'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/20'>
              <XCircle className='h-6 w-6 text-red-600 dark:text-red-400' />
            </div>
            <div>
              <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                {t('cannot_delete_posted_invoice') ||
                  'Cannot Delete Posted Invoice'}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          {/* Invoice Info */}
          <div className='rounded-lg bg-stone-50 p-4 dark:bg-stone-900/50'>
            <div className='space-y-2'>
              <div className='flex justify-between'>
                <span className='text-sm text-stone-600 dark:text-stone-400'>
                  {t('invoice') || 'Invoice'}:
                </span>
                <span className='font-mono text-sm font-medium text-stone-900 dark:text-stone-100'>
                  {invoiceNumber}
                </span>
              </div>
              {journalCode && (
                <div className='flex justify-between'>
                  <span className='text-sm text-stone-600 dark:text-stone-400'>
                    {t('gl_journal') || 'GL Journal'}:
                  </span>
                  <span className='font-mono text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {journalCode} ({t('posted') || 'Posted'})
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Error Message */}
          <div className='rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/10'>
            <div className='mb-2 flex items-center gap-2'>
              <AlertTriangle className='h-4 w-4 text-red-600 dark:text-red-400' />
              <h4 className='text-sm font-semibold text-red-900 dark:text-red-100'>
                ⛔{' '}
                {t('gl_delete_restriction') ||
                  'This invoice has been posted to General Ledger and cannot be deleted directly.'}
              </h4>
            </div>
          </div>

          {/* Required Process */}
          <div>
            <h4 className='mb-2 text-sm font-semibold text-stone-900 dark:text-stone-100'>
              {t('required_process') || 'Required Process'}:
            </h4>
            <ol className='space-y-2 rounded-lg bg-stone-50 p-4 dark:bg-stone-900/50'>
              <li className='flex gap-2 text-sm text-stone-700 dark:text-stone-300'>
                <span className='font-semibold'>1.</span>
                <span>
                  {t('create_reversal_journal_in_gl') ||
                    'Create reversal journal in GL'}
                </span>
              </li>
              <li className='flex gap-2 text-sm text-stone-700 dark:text-stone-300'>
                <span className='font-semibold'>2.</span>
                <span>
                  {t('mark_invoice_as_void') ||
                    'Mark invoice as void/cancelled in AR'}
                </span>
              </li>
            </ol>
          </div>

          {/* Contact Support */}
          <div className='rounded-lg border border-orange-200 bg-orange-50 p-3 dark:border-orange-800 dark:bg-orange-900/10'>
            <p className='text-sm text-orange-800 dark:text-orange-200'>
              {t('contact_accounting_team') ||
                'Please contact accounting team for assistance.'}
            </p>
          </div>
        </div>

        <DialogFooter className='gap-2'>
          {onContactSupport && (
            <Button
              type='button'
              variant='outline'
              onClick={() => {
                onContactSupport();
                onOpenChange(false);
              }}
              className='gap-2'
            >
              {t('contact_support') || 'Contact Support'}
            </Button>
          )}
          <Button type='button' onClick={() => onOpenChange(false)}>
            {t('close') || 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GLDeleteWarningModal;
