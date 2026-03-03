'use client';

import { AlertTriangle, FileText, RefreshCw } from 'lucide-react';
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

interface GLFailureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoiceNumber: string;
  totalAmount: number;
  error: string;
  onRetry?: () => void;
  onViewDetails?: () => void;
  isRetrying?: boolean;
}

const GLFailureModal: React.FC<GLFailureModalProps> = ({
  open,
  onOpenChange,
  invoiceNumber,
  totalAmount,
  error,
  onRetry,
  onViewDetails,
  isRetrying = false,
}) => {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md bg-white dark:bg-stone-950'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100 dark:bg-yellow-900/20'>
              <AlertTriangle className='h-6 w-6 text-yellow-600 dark:text-yellow-400' />
            </div>
            <div>
              <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                {t('invoice_created_with_gl_warning') ||
                  'Invoice Created with GL Warning'}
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
              <div className='mt-3 flex items-center gap-2 text-sm'>
                <span className='text-green-600 dark:text-green-400'>✅</span>
                <span className='text-stone-700 dark:text-stone-300'>
                  {t('saved_to_ar_database') || 'Saved to AR Database'}
                </span>
              </div>
            </div>
          </div>

          {/* GL Error */}
          <div className='rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/10'>
            <div className='mb-2 flex items-center gap-2'>
              <AlertTriangle className='h-4 w-4 text-red-600 dark:text-red-400' />
              <h4 className='text-sm font-semibold text-red-900 dark:text-red-100'>
                {t('gl_posting_failed') || 'General Ledger Posting Failed'}
              </h4>
            </div>
            <p className='text-sm text-red-700 dark:text-red-300'>
              {t('error') || 'Error'}: {error}
            </p>
          </div>

          {/* Action Required */}
          <div className='rounded-lg border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-800 dark:bg-yellow-900/10'>
            <h4 className='mb-2 text-sm font-semibold text-yellow-900 dark:text-yellow-100'>
              ⚠️ {t('action_required') || 'Action Required'}
            </h4>
            <p className='text-xs text-yellow-800 dark:text-yellow-200'>
              {t('gl_posting_failed_message') ||
                'This invoice is saved but not yet reflected in General Ledger. Please retry posting or contact IT support.'}
            </p>
          </div>
        </div>

        <DialogFooter className='gap-2'>
          {onRetry && (
            <Button
              type='button'
              onClick={onRetry}
              disabled={isRetrying}
              className='gap-2 bg-orange-600 hover:bg-orange-700'
            >
              {isRetrying ? (
                <>
                  <RefreshCw className='h-4 w-4 animate-spin' />
                  {t('retrying') || 'Retrying...'}
                </>
              ) : (
                <>
                  <RefreshCw className='h-4 w-4' />
                  {t('retry_gl_posting') || 'Retry GL Posting'}
                </>
              )}
            </Button>
          )}
          {onViewDetails && (
            <Button
              type='button'
              variant='outline'
              onClick={() => {
                onViewDetails();
                onOpenChange(false);
              }}
              className='gap-2'
            >
              <FileText className='h-4 w-4' />
              {t('view_details') || 'View Details'}
            </Button>
          )}
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
          >
            {t('close') || 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default GLFailureModal;
