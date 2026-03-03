'use client';

import { format } from 'date-fns/format';
import {
  ArrowRight,
  ArrowRightLeft,
  Calendar,
  FileText,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/types';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { getMonthName } from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetTransferDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetTransfer?: AccountBudgetTransfer | null;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const BudgetTransferDetailModal: React.FC<
  BudgetTransferDetailModalProps
> = ({ open, onOpenChange, budgetTransfer }) => {
  const { t } = useTranslation();

  if (!budgetTransfer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-3xl overflow-hidden rounded-xl border border-stone-200 bg-white p-0 shadow-xl dark:border-stone-800 dark:bg-stone-950'>
        {/* Header */}
        <div className='bg-stone-50/50 p-6 pb-4 dark:bg-stone-900/50'>
          <DialogHeader>
            <div className='flex items-center gap-3'>
              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30'>
                <ArrowRightLeft className='h-6 w-6 text-blue-600 dark:text-blue-400' />
              </div>
              <div>
                <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                  {t('transfer_details')}
                </DialogTitle>
                <DialogDescription className='mt-1 text-xs font-medium text-stone-500'>
                  #{budgetTransfer.transaction_number}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className='max-h-[80vh] overflow-y-auto p-6 pt-2'>
          <div className='space-y-8'>
            {/* General Info */}
            <div className='grid grid-cols-3 gap-6'>
              <DetailRow
                label={t('transaction_number')}
                value={
                  <span className='font-semibold text-stone-900 dark:text-stone-100'>
                    {budgetTransfer.transaction_number}
                  </span>
                }
                icon={<FileText className='h-3.5 w-3.5' />}
              />
              <DetailRow
                label={t('date')}
                value={format(
                  new Date(budgetTransfer.trans_date),
                  'dd MMM yyyy',
                )}
                icon={<Calendar className='h-3.5 w-3.5' />}
              />
              <DetailRow
                label={t('fiscal_year')}
                value={budgetTransfer.transfer_year}
                icon={<Calendar className='h-3.5 w-3.5' />}
              />
            </div>

            <Separator className='bg-stone-100 dark:bg-stone-800' />

            {/* Transfer Flow */}
            <div className='relative grid gap-6 md:grid-cols-2'>
              {/* Arrow Indicator (Desktop) */}
              <div className='absolute left-1/2 top-1/2 z-10 hidden -translate-x-1/2 -translate-y-1/2 transform rounded-full border border-stone-200 bg-white p-2 shadow-sm dark:border-stone-700 dark:bg-stone-800 md:block'>
                <ArrowRight className='h-5 w-5 text-stone-400' />
              </div>

              {/* Source (From) */}
              <div className='group relative overflow-hidden rounded-xl border border-stone-200 bg-stone-50/50 p-5 transition-all hover:border-red-200 hover:bg-red-50/30 dark:border-stone-800 dark:bg-stone-900/50 dark:hover:border-red-900/50 dark:hover:bg-red-900/10'>
                <div className='mb-4 flex items-center justify-between'>
                  <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500 group-hover:text-red-600 dark:text-stone-400 dark:group-hover:text-red-400'>
                    <TrendingDown className='h-4 w-4' /> {t('transfer_from')}
                  </p>
                  <Badge
                    variant='outline'
                    className='group-hover:border-red-200 group-hover:bg-red-100 group-hover:text-red-700 dark:group-hover:border-red-900 dark:group-hover:bg-red-900/30 dark:group-hover:text-red-400'
                  >
                    {getMonthName(budgetTransfer.from_month)}
                  </Badge>
                </div>

                <div className='space-y-3'>
                  <div>
                    <span className='text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400'>
                      {t('account_number')}
                    </span>
                    <p className='font-medium text-stone-900 dark:text-stone-100'>
                      {budgetTransfer.from_account?.account_code ||
                        budgetTransfer.from_account_id}
                    </p>
                  </div>
                  <div>
                    <span className='text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400'>
                      {t('account_name')}
                    </span>
                    <p className='font-semibold text-stone-900 dark:text-stone-100'>
                      {budgetTransfer.from_account?.account_name || '-'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Destination (To) */}
              <div className='group relative overflow-hidden rounded-xl border border-stone-200 bg-stone-50/50 p-5 transition-all hover:border-green-200 hover:bg-green-50/30 dark:border-stone-800 dark:bg-stone-900/50 dark:hover:border-green-900/50 dark:hover:bg-green-900/10'>
                <div className='mb-4 flex items-center justify-between'>
                  <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500 group-hover:text-green-600 dark:text-stone-400 dark:group-hover:text-green-400'>
                    <TrendingUp className='h-4 w-4' /> {t('transfer_to')}
                  </p>
                  <Badge
                    variant='outline'
                    className='group-hover:border-green-200 group-hover:bg-green-100 group-hover:text-green-700 dark:group-hover:border-green-900 dark:group-hover:bg-green-900/30 dark:group-hover:text-green-400'
                  >
                    {getMonthName(budgetTransfer.to_month)}
                  </Badge>
                </div>

                <div className='space-y-3'>
                  <div>
                    <span className='text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400'>
                      {t('account_number')}
                    </span>
                    <p className='font-medium text-stone-900 dark:text-stone-100'>
                      {budgetTransfer.to_account?.account_code ||
                        budgetTransfer.to_account_id}
                    </p>
                  </div>
                  <div>
                    <span className='text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400'>
                      {t('account_name')}
                    </span>
                    <p className='font-semibold text-stone-900 dark:text-stone-100'>
                      {budgetTransfer.to_account?.account_name || '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Amount Section */}
            <div className='rounded-xl bg-gradient-to-r from-orange-50 to-orange-100/50 p-6 dark:from-orange-950/30 dark:to-orange-900/10'>
              <div className='flex flex-col items-center justify-center text-center'>
                <span className='mb-2 text-xs font-bold uppercase tracking-widest text-orange-600/70 dark:text-orange-400/70'>
                  {t('total_transfer_amount')}
                </span>
                <span className='text-4xl font-bold tracking-tight text-orange-600 dark:text-orange-400'>
                  {formatNumberDisplay(budgetTransfer.transfer_amount)}
                </span>
              </div>
            </div>

            {/* Description */}
            {budgetTransfer.description && (
              <div className='rounded-lg border border-stone-200 p-4 dark:border-stone-800'>
                <DetailRow
                  label={t('description')}
                  value={budgetTransfer.description}
                  icon={<FileText className='h-3.5 w-3.5' />}
                />
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Sub-component for consistent row styling
function DetailRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className='flex flex-col gap-1.5'>
      <div className='flex items-center gap-1.5 text-stone-500 dark:text-stone-400'>
        {icon}
        <span className='text-xs font-bold uppercase tracking-wider'>
          {label}
        </span>
      </div>
      <div className='text-sm font-medium text-stone-900 dark:text-stone-100'>
        {value}
      </div>
    </div>
  );
}
