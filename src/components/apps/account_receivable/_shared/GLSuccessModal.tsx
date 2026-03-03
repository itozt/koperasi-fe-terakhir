'use client';

import { CheckCircle, ExternalLink } from 'lucide-react';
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

import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

interface GLSuccessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceNumber: string;
  totalAmount: number;
  journalCode?: string;
  postedAt?: string;
  onViewJournal?: () => void;
  onViewInvoice?: () => void;
}

const GLSuccessModal: React.FC<GLSuccessModalProps> = ({
  open,
  onOpenChange,
  invoiceNumber,
  totalAmount,
  journalCode,
  postedAt,
  onViewJournal,
  onViewInvoice,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md bg-white dark:bg-stone-950'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20'>
              <CheckCircle className='h-6 w-6 text-green-600 dark:text-green-400' />
            </div>
            <div>
              <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                {t('invoice_created_successfully') ||
                  'Invoice Created Successfully'}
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
                  {t('invoice_number') || 'Invoice Number'}:
                </span>
                <span className='font-mono text-sm font-medium text-stone-900 dark:text-stone-100'>
                  {invoiceNumber}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-sm text-stone-600 dark:text-stone-400'>
                  {t('total_amount') || 'Total Amount'}:
                </span>
                <span className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                  {formatCurrencyDisplay(totalAmount, 'IDR')}
                </span>
              </div>
            </div>
          </div>

          {/* GL Status */}
          {journalCode && (
            <div className='rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/10'>
              <div className='mb-2 flex items-center gap-2'>
                <CheckCircle className='h-4 w-4 text-green-600 dark:text-green-400' />
                <h4 className='text-sm font-semibold text-green-900 dark:text-green-100'>
                  {t('gl_status') || 'General Ledger Status'}
                </h4>
              </div>
              <div className='space-y-1.5'>
                <div className='flex items-center gap-2'>
                  <span className='text-xs text-green-700 dark:text-green-300'>
                    ✅ {t('posted_to_gl') || 'Posted to GL'}
                  </span>
                </div>
                <div className='flex justify-between text-xs'>
                  <span className='text-green-700 dark:text-green-300'>
                    {t('journal_code') || 'Journal Code'}:
                  </span>
                  <span className='font-mono font-medium text-green-900 dark:text-green-100'>
                    {journalCode}
                  </span>
                </div>
                {postedAt && (
                  <div className='flex justify-between text-xs'>
                    <span className='text-green-700 dark:text-green-300'>
                      {t('posted_at') || 'Posted at'}:
                    </span>
                    <span className='text-green-900 dark:text-green-100'>
                      {new Date(postedAt).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className='gap-2'>
          {onViewJournal && journalCode && (
            <Button
              type='button'
              variant='outline'
              onClick={() => {
                onViewJournal();
                onOpenChange(false);
              }}
              className='gap-2'
            >
              <ExternalLink className='h-4 w-4' />
              {t('view_gl_journal') || 'View GL Journal'}
            </Button>
          )}
          {onViewInvoice && (
            <Button
              type='button'
              variant='outline'
              onClick={() => {
                onViewInvoice();
                onOpenChange(false);
              }}
            >
              {t('view_invoice') || 'View Invoice'}
            </Button>
          )}
          <Button
            type='button'
            onClick={() => onOpenChange(false)}
            className='bg-orange-600 hover:bg-orange-700'
          >
            {t('close') || 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GLSuccessModal;
