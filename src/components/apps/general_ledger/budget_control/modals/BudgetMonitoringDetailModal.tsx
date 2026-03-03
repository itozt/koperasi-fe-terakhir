import {
  Activity,
  Calculator,
  CreditCard,
  FileText,
  Hash,
  PieChart,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import type { BudgetMonitoringItem } from '@/hooks/general_ledger/new/account_budget/types';
import { useGetBudgetMonitoringById } from '@/hooks/general_ledger/new/account_budget/useGetBudgetMonitoringById';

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

interface BudgetMonitoringDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budgetMonitoringItem?: BudgetMonitoringItem | null;
  year: number;
  month: number;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const BudgetMonitoringDetailModal: React.FC<
  BudgetMonitoringDetailModalProps
> = ({ open, onOpenChange, budgetMonitoringItem, year, month }) => {
  const { t } = useTranslation();

  // Fetch detailed data by ID (specifically to get transfers list)
  const { data: response, isLoading } = useGetBudgetMonitoringById(
    budgetMonitoringItem?.id || 0,
    open && !!budgetMonitoringItem,
  );

  if (!budgetMonitoringItem && !isLoading) return null;

  const item = response || budgetMonitoringItem;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-[90vh] max-w-4xl overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-950'>
        <DialogHeader className='mb-6'>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/30'>
              <Activity className='h-6 w-6 text-indigo-600 dark:text-indigo-400' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
                {t('budget_monitoring_details')}
              </DialogTitle>
              <div className='flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400'>
                <span className='font-medium'>{formatPeriod(year, month)}</span>
                <span>•</span>
                <span className=''>
                  {item?.account?.account_no || item?.account_code}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        {isLoading && !response ? (
          <div className='space-y-6'>
            <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
              <Skeleton className='h-20 w-full rounded-lg' />
              <Skeleton className='h-20 w-full rounded-lg' />
              <Skeleton className='h-20 w-full rounded-lg' />
              <Skeleton className='h-20 w-full rounded-lg' />
            </div>
            <Skeleton className='h-24 w-full rounded-lg' />
            <Skeleton className='h-64 w-full rounded-lg' />
          </div>
        ) : item ? (
          <div className='space-y-8'>
            {/* Summary Cards */}
            <div className='grid grid-cols-2 gap-4 lg:grid-cols-4'>
              {/* Initial */}
              <div className='rounded-xl border border-stone-100 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-900/50'>
                <p className='mb-2 text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400'>
                  {t('budget_initial')}
                </p>
                <p className='text-lg font-bold text-stone-700 dark:text-stone-300'>
                  {formatNumberDisplay(
                    Number(item.target_amount ?? item.amount_period),
                  )}
                </p>
              </div>

              {/* Adjusted */}
              <div className='rounded-xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-900/30 dark:bg-blue-900/10'>
                <p className='mb-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400'>
                  {t('budget_adjusted')}
                </p>
                <p className='text-lg font-bold text-stone-700 dark:text-stone-300'>
                  {formatNumberDisplay(Number(item.adjusted_amount))}
                </p>
              </div>

              {/* Realization */}
              <div className='rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-900/30 dark:bg-indigo-900/10'>
                <p className='mb-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400'>
                  {t('realization')}
                </p>
                <p className='text-lg font-bold text-indigo-700 dark:text-indigo-300'>
                  {formatNumberDisplay(Number(item.used_amount))}
                </p>
              </div>

              {/* Remaining */}
              <div className='rounded-xl border border-green-100 bg-green-50/50 p-4 dark:border-green-900/30 dark:bg-green-900/10'>
                <p className='mb-2 text-xs font-bold uppercase tracking-wider text-green-600 dark:text-green-400'>
                  {t('remaining')}
                </p>
                <p className='text-lg font-bold text-green-700 dark:text-green-300'>
                  {formatNumberDisplay(Number(item.available_budget))}
                </p>
              </div>
            </div>

            {/* Account Info */}
            <div className='rounded-xl border border-stone-200 p-5 dark:border-stone-800'>
              <div className='grid grid-cols-2 gap-6'>
                <DetailRow
                  label={t('account')}
                  icon={<Hash className='h-3.5 w-3.5' />}
                  value={
                    <div className='flex flex-col'>
                      <span className='font-bold text-blue-600 dark:text-blue-400'>
                        {item.account?.account_no ||
                          item.account_code ||
                          `ID: ${item.account_id}`}
                      </span>
                      <span className='text-sm text-stone-700 dark:text-stone-300'>
                        {item.account?.name || item.account_name}
                      </span>
                    </div>
                  }
                />
                <DetailRow
                  label={t('analyst')}
                  icon={<FileText className='h-3.5 w-3.5' />}
                  value={item.analyst_name || '-'}
                />
              </div>
            </div>

            <div className='flex flex-col gap-6'>
              {/* Status & Usage */}
              <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                <div className='rounded-xl border border-stone-200 p-5 dark:border-stone-800'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <PieChart className='h-4 w-4 text-stone-400' />
                      <span className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                        {t('usage_percentage')}
                      </span>
                    </div>
                    <Badge
                      variant={
                        item.is_over_budget
                          ? 'destructive'
                          : Number(item.utilization_rate) >= 80
                            ? 'secondary'
                            : 'outline'
                      }
                      className={`ml-2 ${
                        !item.is_over_budget &&
                        Number(item.utilization_rate) >= 80
                          ? 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800'
                          : ''
                      }`}
                    >
                      {item.is_over_budget
                        ? t('status_exceeded')
                        : Number(item.utilization_rate) >= 80
                          ? t('status_warning')
                          : t('status_safe')}
                    </Badge>
                  </div>

                  <div className='mt-6 flex flex-col items-center justify-center py-2'>
                    <span
                      className={`text-4xl font-extrabold tracking-tight ${
                        Number(item.utilization_rate) > 100
                          ? 'text-red-600 dark:text-red-400'
                          : Number(item.utilization_rate) >= 80
                            ? 'text-yellow-600 dark:text-yellow-400'
                            : 'text-green-600 dark:text-green-400'
                      }`}
                    >
                      {Number(item.utilization_rate).toFixed(1)}%
                    </span>
                    <div className='mt-4 h-2 w-full overflow-hidden rounded-full bg-stone-100 dark:bg-stone-800'>
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          Number(item.utilization_rate) > 100
                            ? 'bg-red-500'
                            : Number(item.utilization_rate) >= 80
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                        }`}
                        style={{
                          width: `${Math.min(Number(item.utilization_rate), 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Calculation Breakdown Mini */}
                <div className='rounded-xl bg-stone-50 p-5 text-sm dark:bg-stone-900/50'>
                  <h4 className='mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500'>
                    <Calculator className='h-3.5 w-3.5' />
                    {t('calculation_summary')}
                  </h4>
                  <div className='grow space-y-2 text-stone-600 dark:text-stone-400'>
                    <div className='flex justify-between'>
                      <span>{t('initial')}</span>
                      <span>
                        {formatNumberDisplay(
                          Number(item.target_amount ?? item.amount_period),
                        )}
                      </span>
                    </div>
                    <div className='flex justify-between'>
                      <span>{t('net_transfer')}</span>
                      <span
                        className={
                          Number(item.adjusted_amount) -
                            Number(item.target_amount ?? item.amount_period) >
                          0
                            ? 'text-green-600'
                            : Number(item.adjusted_amount) -
                                  Number(
                                    item.target_amount ?? item.amount_period,
                                  ) <
                                0
                              ? 'text-red-600'
                              : ''
                        }
                      >
                        {Number(item.adjusted_amount) -
                          Number(item.target_amount ?? item.amount_period) >
                        0
                          ? '+'
                          : ''}
                        {formatNumberDisplay(
                          Number(item.adjusted_amount) -
                            Number(item.target_amount ?? item.amount_period),
                        )}
                      </span>
                    </div>
                    <div className='border-t border-stone-200 pt-1 dark:border-stone-700'>
                      <div className='flex justify-between font-bold text-stone-900 dark:text-stone-100'>
                        <span>{t('adjusted')}</span>
                        <span>
                          {formatNumberDisplay(Number(item.adjusted_amount))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator className='bg-stone-200 dark:bg-stone-800' />

              {/* Detailed Transfers Table */}
              <div className='space-y-4'>
                <div className='flex items-center justify-between'>
                  <h4 className='flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300'>
                    <CreditCard className='h-4 w-4' />
                    {t('budget_transfers_history')}
                  </h4>
                  <Badge variant='secondary'>
                    {item.transfers?.length || 0} {t('transfers')}
                  </Badge>
                </div>

                <div className='overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                  <Table>
                    <TableHeader className='bg-stone-50 dark:bg-stone-900'>
                      <TableRow>
                        <TableHead className='w-[150px] text-xs font-bold uppercase tracking-wider'>
                          {t('date')}
                        </TableHead>
                        <TableHead className='w-[180px] text-xs font-bold uppercase tracking-wider'>
                          {t('transaction_no')}
                        </TableHead>
                        <TableHead className='text-xs font-bold uppercase tracking-wider'>
                          {t('description')}
                        </TableHead>
                        <TableHead className='text-right text-xs font-bold uppercase tracking-wider'>
                          {t('amount')}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {item.transfers && item.transfers.length > 0 ? (
                        item.transfers.map((tf, idx) => (
                          <TableRow key={tf.id || idx}>
                            <TableCell className='py-3 text-xs'>
                              {new Date(tf.trans_date).toLocaleDateString()}
                            </TableCell>
                            <TableCell className='py-3 text-xs font-bold text-blue-600 dark:text-blue-400'>
                              {tf.transaction_number}
                            </TableCell>
                            <TableCell className='py-3 text-xs text-stone-600 dark:text-stone-400'>
                              {tf.description || '-'}
                            </TableCell>
                            <TableCell className='py-3 text-right text-xs font-bold'>
                              <div className='flex items-center justify-end gap-1.5'>
                                {tf.from_account_id === item.account_id ? (
                                  <Badge
                                    variant='outline'
                                    className='h-5 border-red-200 bg-red-50 px-1 text-[10px] text-red-600 dark:border-red-900/30'
                                  >
                                    OUT
                                  </Badge>
                                ) : (
                                  <Badge
                                    variant='outline'
                                    className='h-5 border-green-200 bg-green-50 px-1 text-[10px] text-green-600 dark:border-green-900/30'
                                  >
                                    IN
                                  </Badge>
                                )}
                                <span>
                                  {formatNumberDisplay(tf.transfer_amount)}
                                </span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className='h-24 text-center text-xs italic text-stone-400'
                          >
                            {t('no_transfers_recorded')}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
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

// Sub-component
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
      <div className='text-base font-medium text-stone-900 dark:text-stone-100'>
        {value}
      </div>
    </div>
  );
}
