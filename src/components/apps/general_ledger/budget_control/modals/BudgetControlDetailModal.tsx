'use client';

import dayjs from 'dayjs';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useGetBudgetControlById } from '@/hooks/general_ledger/budget_control/useGetBudgetControlById';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import {
  BUDGET_STATUS,
  formatBudgetAmount,
  getBudgetStatus,
} from '@/helpers/utils/general_ledger/budget_control';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetControlDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: number | null;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
}

function DetailRow({ label, value, isLoading }: DetailRowProps) {
  return (
    <div className='flex flex-col gap-1'>
      <span className='font-semibold text-stone-500 dark:text-stone-400'>
        {label}
      </span>
      {isLoading ? (
        <Skeleton className='h-5 w-3/4' />
      ) : (
        <span className='font-medium text-stone-900 dark:text-stone-100'>
          {value}
        </span>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const BudgetControlDetailModal: React.FC<BudgetControlDetailModalProps> = ({
  open,
  onOpenChange,
  id,
}) => {
  const { t } = useTranslation();
  const { data: budget, isLoading } = useGetBudgetControlById(id ?? 0, open);

  if (!open) return null;

  const usagePercent = budget ? parseFloat(budget.usage_percent) : 0;
  const status = budget ? getBudgetStatus(budget) : '';

  let statusColor = 'bg-stone-200 text-stone-800';
  let progressColor = 'bg-stone-200';

  if (status === BUDGET_STATUS.EXCEEDED) {
    statusColor =
      'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    progressColor = 'bg-red-500';
  } else if (status === BUDGET_STATUS.OVER_BUDGET) {
    statusColor =
      'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
    progressColor = 'bg-orange-500';
  } else if (status === BUDGET_STATUS.ON_BUDGET) {
    statusColor =
      'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    progressColor = 'bg-green-500';
  } else if (status === BUDGET_STATUS.UNDER_BUDGET) {
    statusColor =
      'bg-sky-100 text-sky-800 dark:bg-sky-900/30 dark:text-sky-400';
    progressColor = 'bg-sky-500';
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md rounded-xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-950 sm:max-w-lg'>
        <DialogHeader className='mb-4'>
          <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
            {t('budget_details')}
          </DialogTitle>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {budget?.coa_name || t('loading')}
          </p>
        </DialogHeader>

        {isLoading ? (
          <div className='flex h-40 items-center justify-center space-y-4'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent' />
          </div>
        ) : budget ? (
          <div className='space-y-6'>
            {/* Status Section */}
            <div className='flex items-center justify-between'>
              <Badge className={`inline-flex items-center ${statusColor}`}>
                {t(status.toLowerCase())}
              </Badge>
              <span className='font-mono font-bold'>
                {usagePercent}% {t('used')}
              </span>
            </div>

            <Progress
              value={Math.min(usagePercent, 100)}
              className='h-2'
              indicatorClassName={progressColor}
            />

            <div className='grid grid-cols-2 gap-4 text-sm'>
              <DetailRow
                label={t('period')}
                value={budget.accounting_period_name}
              />
              <DetailRow
                label={t('chart_of_account')}
                value={<span className='font-mono'>{budget.coa_number}</span>}
              />
            </div>

            <div className='space-y-4 rounded-lg bg-stone-50 p-4 dark:bg-stone-900/50'>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-stone-500'>
                  {t('budget_amount')}
                </span>
                <span className='font-mono font-bold text-lg'>
                  {formatBudgetAmount(budget.amount)}
                </span>
              </div>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-stone-500'>
                  {t('actual_usage')}
                </span>
                <span className='font-mono font-semibold text-stone-900 dark:text-stone-100'>
                  {formatBudgetAmount(budget.actual_amount)}
                </span>
              </div>
              <div className='flex justify-between items-center border-t border-stone-200 dark:border-stone-800 pt-2'>
                <span className='text-sm font-medium text-stone-500'>
                  {t('remaining')}
                </span>
                <span className='font-mono font-bold text-green-600 dark:text-green-400'>
                  {formatBudgetAmount(budget.remaining_budget)}
                </span>
              </div>
            </div>

            {budget.description && (
              <div className='flex flex-col gap-1 text-sm'>
                <span className='font-semibold text-stone-500 dark:text-stone-400'>
                  {t('description')}
                </span>
                <span className='text-stone-900 dark:text-stone-100'>
                  {budget.description}
                </span>
              </div>
            )}

            <div className='grid grid-cols-2 gap-4 text-sm'>
              <DetailRow
                label={t('threshold')}
                value={
                  budget.threshold_percent
                    ? `${budget.threshold_percent}% (${formatBudgetAmount(budget.threshold_amount)})`
                    : '-'
                }
              />
            </div>

            <Separator className='bg-stone-200 dark:bg-stone-800' />

            <div className='grid grid-cols-2 gap-4 text-xs text-stone-500 dark:text-stone-400'>
              <div className='flex flex-col gap-1'>
                <span>{t('created_at')}</span>
                <span>
                  {budget.created_at
                    ? dayjs(budget.created_at).format('DD MMM YYYY, HH:mm')
                    : '-'}
                </span>
              </div>
              <div className='flex flex-col gap-1'>
                <span>{t('last_updated')}</span>
                <span>
                  {budget.updated_at
                    ? dayjs(budget.updated_at).format('DD MMM YYYY, HH:mm')
                    : '-'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className='flex h-20 items-center justify-center text-stone-500'>
            {t('no_data_found')}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BudgetControlDetailModal;
