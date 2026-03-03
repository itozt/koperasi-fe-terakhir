'use client';

import {
  Calendar,
  CreditCard,
  FileText,
  TrendingUp,
  User,
  Wallet,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountBudgetTarget } from '@/hooks/general_ledger/new/account_budget/types';
import { useGetBudgetTargetById } from '@/hooks/general_ledger/new/account_budget/useGetBudgetTargetById';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetTargetDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetTarget?: AccountBudgetTarget | null;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

function DetailRow({ label, value, icon, className }: DetailRowProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <div className='flex items-center gap-1.5'>
        {icon && <span className='text-stone-400'>{icon}</span>}
        <span className='text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400'>
          {label}
        </span>
      </div>
      <div className='font-medium text-stone-900 dark:text-stone-100'>
        {value || '-'}
      </div>
    </div>
  );
}

// ============================================================================
// COMPONENT
// ============================================================================

export const BudgetTargetDetailModal: React.FC<
  BudgetTargetDetailModalProps
> = ({ open, onOpenChange, budgetTarget }) => {
  const { t } = useTranslation();

  // Fetch detailed data by ID
  const { data: response, isLoading } = useGetBudgetTargetById(
    budgetTarget?.id || 0,
    open && !!budgetTarget,
  );

  const calculatedData = React.useMemo(() => {
    if (!response) return null;

    // Calculate totals
    const total_budget = response.details.reduce(
      (sum, d) => sum + Number(d.amount_period || 0),
      0,
    );
    const total_used = response.details.reduce(
      (sum, d) => sum + Number(d.used_amount || 0),
      0,
    );
    const total_adjusted = response.details.reduce(
      (sum, d) => sum + Number(d.adjusted_amount || 0),
      0,
    );
    const total_remaining = total_adjusted - total_used;

    return {
      ...response,
      total_budget,
      total_used,
      total_remaining,
    };
  }, [response]);

  const targetDataCalculated = calculatedData;

  const getStatusAndVariance = (detail: {
    adjusted_amount: string;
    used_amount: string;
  }) => {
    const budget = Number(detail.adjusted_amount);
    const used = Number(detail.used_amount);
    const variance_percent = budget > 0 ? (used / budget) * 100 : 0;

    let status: 'SAFE' | 'WARNING' | 'EXCEEDED' = 'SAFE';
    if (variance_percent > 100) status = 'EXCEEDED';
    else if (variance_percent > 80) status = 'WARNING';

    return { status, variance_percent };
  };

  const getStatusBadge = (status: 'SAFE' | 'WARNING' | 'EXCEEDED') => {
    const config = {
      SAFE: {
        variant: 'outline' as const,
        className:
          'border-green-300 bg-green-50 text-green-700 dark:border-green-700 dark:bg-green-950 dark:text-green-400',
        label: t('safe'),
      },
      WARNING: {
        variant: 'outline' as const,
        className:
          'border-yellow-300 bg-yellow-50 text-yellow-700 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-400',
        label: t('warning'),
      },
      EXCEEDED: {
        variant: 'destructive' as const,
        className:
          'border-red-300 bg-red-50 text-red-700 dark:border-red-700 dark:bg-red-950 dark:text-red-400',
        label: t('exceeded'),
      },
    };

    const { variant, className, label } = config[status];
    return (
      <Badge variant={variant} className={className}>
        {label}
      </Badge>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] max-w-6xl overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-950'>
        <DialogHeader className='mb-6'>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 dark:bg-orange-900/30'>
              <Wallet className='h-6 w-6 text-orange-600 dark:text-orange-400' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
                {t('budget_details')}
              </DialogTitle>
              <p className='text-sm text-stone-500 dark:text-stone-400'>
                {budgetTarget
                  ? formatPeriod(
                      budgetTarget.budget_year,
                      budgetTarget.budget_month,
                    )
                  : ''}
              </p>
            </div>
          </div>
        </DialogHeader>

        {isLoading ? (
          <div className='space-y-6'>
            <div className='grid grid-cols-3 gap-4'>
              <Skeleton className='h-24 w-full rounded-lg' />
              <Skeleton className='h-24 w-full rounded-lg' />
              <Skeleton className='h-24 w-full rounded-lg' />
            </div>
            <Skeleton className='h-16 w-full rounded-lg' />
            <Skeleton className='h-64 w-full rounded-lg' />
          </div>
        ) : targetDataCalculated ? (
          <div className='space-y-8'>
            {/* Top Cards: Summary */}
            <div className='grid grid-cols-3 gap-6'>
              {/* Initial Budget */}
              <div className='relative overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 shadow-sm dark:border-blue-900/50 dark:from-blue-950/30 dark:to-stone-900'>
                <div className='relative z-10'>
                  <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600/80 dark:text-blue-400/80'>
                    <CreditCard className='h-3.5 w-3.5' />{' '}
                    {t('total_adjusted_budget')}
                  </p>
                  <p className='mt-2 text-2xl font-bold text-blue-700 dark:text-blue-300'>
                    {formatNumberDisplay(targetDataCalculated.total_budget)}
                  </p>
                </div>
                <div className='absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-blue-100/50 blur-xl dark:bg-blue-900/20' />
              </div>

              {/* Realization */}
              <div className='relative overflow-hidden rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-white p-5 shadow-sm dark:border-indigo-900/50 dark:from-indigo-950/30 dark:to-stone-900'>
                <div className='relative z-10'>
                  <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600/80 dark:text-indigo-400/80'>
                    <TrendingUp className='h-3.5 w-3.5' />{' '}
                    {t('total_realization')}
                  </p>
                  <p className='mt-2 text-2xl font-bold text-indigo-700 dark:text-indigo-300'>
                    {formatNumberDisplay(targetDataCalculated.total_used)}
                  </p>
                </div>
                <div className='absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-indigo-100/50 blur-xl dark:bg-indigo-900/20' />
              </div>

              {/* Remaining */}
              <div className='relative overflow-hidden rounded-xl border border-green-100 bg-gradient-to-br from-green-50 to-white p-5 shadow-sm dark:border-green-900/50 dark:from-green-950/30 dark:to-stone-900'>
                <div className='relative z-10'>
                  <p className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-600/80 dark:text-green-400/80'>
                    <Wallet className='h-3.5 w-3.5' /> {t('total_remaining')}
                  </p>
                  <p className='mt-2 text-2xl font-bold text-green-700 dark:text-green-300'>
                    {formatNumberDisplay(targetDataCalculated.total_remaining)}
                  </p>
                </div>
                <div className='absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-green-100/50 blur-xl dark:bg-green-900/20' />
              </div>
            </div>

            {/* Info Section */}
            <div className='rounded-xl border border-stone-200 bg-stone-50/50 p-5 dark:border-stone-800 dark:bg-stone-900/50'>
              <div className='grid grid-cols-4 gap-6'>
                <DetailRow
                  label={t('period')}
                  icon={<Calendar className='h-3.5 w-3.5' />}
                  value={
                    <span className='font-bold text-blue-600 dark:text-blue-400'>
                      {formatPeriod(
                        targetDataCalculated.budget_year,
                        targetDataCalculated.budget_month,
                      )}
                    </span>
                  }
                />
                <DetailRow
                  label={t('analyst')}
                  icon={<User className='h-3.5 w-3.5' />}
                  value={targetDataCalculated.analyst_name}
                />
                <div className='col-span-2'>
                  <DetailRow
                    label={t('notes')}
                    icon={<FileText className='h-3.5 w-3.5' />}
                    value={targetDataCalculated.notes}
                  />
                </div>
              </div>
            </div>

            <Separator className='bg-stone-200 dark:bg-stone-800' />

            {/* Budget Items Table */}
            <div>
              <div className='mb-4 flex items-center justify-between'>
                <h4 className='flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300'>
                  <FileText className='h-4 w-4' />
                  {t('budget_items_detail')}
                </h4>
                <Badge variant='secondary'>
                  {targetDataCalculated.details?.length || 0} Items
                </Badge>
              </div>

              <div className='max-h-[400px] overflow-auto rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                <Table>
                  <TableHeader className='bg-stone-50 dark:bg-stone-900'>
                    <TableRow>
                      <TableHead className='w-12 text-center text-xs font-bold uppercase tracking-wider text-stone-500'>
                        #
                      </TableHead>
                      <TableHead className='min-w-[140px] text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('account')}
                      </TableHead>
                      <TableHead className='text-right text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('initial_budget')}
                      </TableHead>
                      <TableHead className='text-right text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('adjusted_budget')}
                      </TableHead>
                      <TableHead className='text-right text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('realization')}
                      </TableHead>
                      <TableHead className='text-right text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('remaining')}
                      </TableHead>

                      <TableHead className='text-center text-xs font-bold uppercase tracking-wider text-stone-500'>
                        %
                      </TableHead>
                      <TableHead className='text-center text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('status')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {targetDataCalculated.details &&
                    targetDataCalculated.details.length > 0 ? (
                      targetDataCalculated.details.map((detail, index) => {
                        const { status, variance_percent } =
                          getStatusAndVariance(detail);
                        const accountName =
                          detail.account?.name ||
                          detail.account?.account_name ||
                          'Total';
                        const accountNumber =
                          detail.account?.account_no ||
                          detail.account?.account_code ||
                          detail.account_id;

                        // Calculate remaining for row
                        const remaining =
                          Number(detail.adjusted_amount) -
                          Number(detail.used_amount);

                        return (
                          <TableRow
                            key={detail.id || index}
                            className='transition-colors hover:bg-stone-50/50 dark:hover:bg-stone-900/50'
                          >
                            <TableCell className='py-4 text-center text-xs font-medium text-stone-500'>
                              {index + 1}
                            </TableCell>
                            <TableCell className='py-4'>
                              <div className='flex flex-col gap-0.5'>
                                <div className='text-xs font-bold text-blue-600 dark:text-blue-400'>
                                  {accountNumber}
                                </div>
                                <div className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                                  {accountName}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className='py-4 text-right'>
                              <div className='text-sm font-medium text-stone-600 dark:text-stone-400'>
                                {formatNumberDisplay(
                                  Number(detail.amount_period),
                                )}
                              </div>
                            </TableCell>

                            <TableCell className='py-4 text-right'>
                              <div className='text-sm font-bold text-blue-700 dark:text-blue-300'>
                                {formatNumberDisplay(
                                  Number(detail.adjusted_amount),
                                )}
                              </div>
                            </TableCell>
                            <TableCell className='py-4 text-right'>
                              <div className='text-sm font-bold text-indigo-600 dark:text-indigo-400'>
                                {formatNumberDisplay(
                                  Number(detail.used_amount),
                                )}
                              </div>
                            </TableCell>
                            <TableCell className='py-4 text-right'>
                              <div className='text-sm font-bold text-green-600 dark:text-green-400'>
                                {formatNumberDisplay(remaining)}
                              </div>
                            </TableCell>
                            <TableCell className='py-4 text-center'>
                              <Badge
                                variant='secondary'
                                className={`text-[10px] ${
                                  variance_percent > 100
                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30'
                                    : variance_percent >= 80
                                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30'
                                      : 'bg-green-100 text-green-700 dark:bg-green-900/30'
                                }`}
                              >
                                {variance_percent.toFixed(1)}%
                              </Badge>
                            </TableCell>
                            <TableCell className='py-4 text-center'>
                              {getStatusBadge(status)}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={9}
                          className='h-32 text-center text-sm italic text-stone-500'
                        >
                          {t('no_budget_details')}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        ) : (
          <div className='flex h-48 flex-col items-center justify-center gap-2 text-stone-500'>
            <FileText className='h-8 w-8 opacity-20' />
            <span className='text-sm italic'>{t('no_data_found')}</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
