'use client';

import dayjs from 'dayjs';
import {
  ArrowRightLeft,
  Building,
  CalendarCheck,
  FileText,
  Printer,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { GLJournalDetail } from '@/hooks/general_ledger/new/journal/types';
import { useGetPeriodEndById } from '@/hooks/general_ledger/new/period_end/useGetPeriodEndById';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// HELPERS
// ============================================================================

const getPeriodEndStatusConfig = (status: string) => {
  switch (status) {
    case 'CLOSED':
      return {
        labelId: 'Tutup Buku',
        icon: CalendarCheck,
      };
    case 'LOCKED':
      return {
        labelId: 'Terkunci',
        icon: CalendarCheck,
      };
    case 'OPEN':
    default:
      return {
        labelId: 'Terbuka',
        icon: CalendarCheck,
      };
  }
};

// ============================================================================
// TYPES
// ============================================================================

interface PeriodEndDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: number | null;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const PeriodEndDetailModal: React.FC<PeriodEndDetailModalProps> = ({
  open,
  onOpenChange,
  id,
}) => {
  const { t } = useTranslation();
  const { data: response, isLoading } = useGetPeriodEndById(
    id ?? 0,
    !!id && open,
  );

  const periodEnd = response?.data;

  if (!open) return null;

  const statusConfig = periodEnd
    ? getPeriodEndStatusConfig(periodEnd.status)
    : null;
  const StatusIcon = statusConfig?.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-5xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden'>
        <DialogHeader className='space-y-3 border-b p-6'>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10'>
              <CalendarCheck className='h-5 w-5 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-gray-900 dark:text-gray-50'>
                {t('period_end_details')}
              </DialogTitle>
              <p className='text-sm font-medium text-gray-600 dark:text-gray-300'>
                {periodEnd?.transaction_number || '-'}
              </p>
            </div>
            <div className='ml-auto flex gap-2'>
              {periodEnd?.status === 'CLOSED' && (
                <Badge className='bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400 border-none'>
                  <CalendarCheck className='mr-1 h-3 w-3' />
                  {t('closed')}
                </Badge>
              )}
              {periodEnd?.deleted_at && (
                <Badge className='bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 border-none'>
                  <Trash2 className='mr-1 h-3 w-3' />
                  {t('deleted')}
                </Badge>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto p-6'>
          {isLoading ? (
            <div className='space-y-6 pt-6'>
              <div className='grid grid-cols-3 gap-4'>
                <Skeleton className='h-24 w-full rounded-xl' />
                <Skeleton className='h-24 w-full rounded-xl' />
                <Skeleton className='h-24 w-full rounded-xl' />
              </div>
              <Skeleton className='h-64 w-full rounded-xl' />
            </div>
          ) : periodEnd ? (
            <div className='space-y-6 mt-6'>
              {/* Period Info Cards */}
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 rounded-xl border-2 bg-gradient-to-br from-background to-muted/20 p-6 shadow-sm'>
                {/* Transaction Number */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <FileText className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('transaction_number')}
                    </p>
                    <p className='mt-1 font-mono text-base font-bold text-foreground'>
                      {periodEnd.transaction_number}
                    </p>
                  </div>
                </div>

                {/* Period */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <CalendarCheck className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('period')}
                    </p>
                    <p className='mt-1 text-base font-bold text-foreground'>
                      {formatPeriod(
                        periodEnd.period_year,
                        periodEnd.period_month,
                      )}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    {StatusIcon && (
                      <StatusIcon className='h-4 w-4 text-primary' />
                    )}
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('status')}
                    </p>
                    <div className='mt-1 flex items-center gap-2'>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          periodEnd.status === 'CLOSED'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}
                      >
                        {statusConfig?.labelId}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Lock Date */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <CalendarCheck className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('lock_date')}
                    </p>
                    <p className='mt-1 text-base font-semibold text-foreground'>
                      {periodEnd.lock_date
                        ? dayjs(periodEnd.lock_date).format('DD MMMM YYYY')
                        : '-'}
                    </p>
                  </div>
                </div>

                {/* Created At */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <FileText className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('created_at')}
                    </p>
                    <p className='mt-1 text-sm font-semibold text-foreground'>
                      {periodEnd.created_at
                        ? dayjs(periodEnd.created_at).format(
                            'DD MMM YYYY HH:mm',
                          )
                        : '-'}
                    </p>
                  </div>
                </div>
              </div>

              <Separator className='my-6' />

              {/* Depreciation Journal Section */}
              <div>
                <div className='mb-4 flex items-center gap-2'>
                  <Building className='h-4 w-4 text-primary' />
                  <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                    {t('depreciation_journal')} (PED)
                  </p>
                  {periodEnd?.depreciation_journal_number && (
                    <Link
                      href={`/general_ledger/journal_management?search=${periodEnd.depreciation_journal_number}`}
                      className='ml-auto font-mono text-sm font-bold text-primary hover:underline'
                    >
                      {periodEnd.depreciation_journal_number}
                    </Link>
                  )}
                </div>

                {isLoading ? (
                  <Skeleton className='h-32 w-full' />
                ) : periodEnd?.depreciation_journal ? (
                  <div className='overflow-hidden rounded-xl border-2 shadow-sm'>
                    <table className='w-full'>
                      <thead className='bg-muted/50'>
                        <tr className='border-b-2'>
                          <th className='px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('account')}
                          </th>
                          <th className='px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('debit')}
                          </th>
                          <th className='px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('credit')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className='divide-y'>
                        {periodEnd.depreciation_journal.details?.map(
                          (detail: GLJournalDetail) => (
                            <tr
                              key={detail.id}
                              className='transition-colors hover:bg-muted/30'
                            >
                              <td className='px-6 py-4'>
                                <div className='text-sm font-bold text-foreground'>
                                  {detail.account?.account_no || '-'}
                                </div>
                                <div className='mt-1 text-xs text-muted-foreground'>
                                  {detail.account?.name || '-'}
                                </div>
                              </td>
                              <td className='px-6 py-4 text-right font-mono text-base font-bold text-foreground'>
                                {Number(detail.debit_amount) > 0 ? (
                                  <span className='text-blue-600 dark:text-blue-400'>
                                    {formatNumberDisplay(detail.debit_amount)}
                                  </span>
                                ) : (
                                  '-'
                                )}
                              </td>
                              <td className='px-6 py-4 text-right font-mono text-base font-bold text-foreground'>
                                {Number(detail.credit_amount) > 0 ? (
                                  <span className='text-red-600 dark:text-red-400'>
                                    {formatNumberDisplay(detail.credit_amount)}
                                  </span>
                                ) : (
                                  '-'
                                )}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                      <tfoot className='bg-primary/5'>
                        <tr className='border-t-2 border-primary/20'>
                          <td className='px-6 py-4 text-right'>
                            <span className='text-xs font-medium italic text-muted-foreground'>
                              ({t('amount_in_idr')})
                            </span>
                          </td>
                          <td className='px-6 py-4 text-right font-mono text-lg font-bold text-foreground'>
                            {formatNumberDisplay(
                              periodEnd.depreciation_journal.total_debit,
                            )}
                          </td>
                          <td className='px-6 py-4 text-right font-mono text-lg font-bold text-foreground'>
                            {formatNumberDisplay(
                              periodEnd.depreciation_journal.total_credit,
                            )}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className='rounded-lg border-2 border-dashed border-stone-300 bg-stone-50 p-6 text-center dark:border-stone-700 dark:bg-stone-900'>
                    <FileText className='mx-auto h-8 w-8 text-stone-400' />
                    <p className='mt-2 text-sm text-muted-foreground'>
                      {t('no_depreciation_journal')}
                    </p>
                  </div>
                )}
              </div>

              {/* Unrealized Gain/Loss Journal Section */}
              <div>
                <div className='mb-4 flex items-center gap-2'>
                  <ArrowRightLeft className='h-4 w-4 text-primary' />
                  <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                    {t('revaluation_journal')} (PEU)
                  </p>
                  {periodEnd?.unrealized_journal_number && (
                    <Link
                      href={`/general_ledger/journal_management?search=${periodEnd.unrealized_journal_number}`}
                      className='ml-auto font-mono text-sm font-bold text-primary hover:underline'
                    >
                      {periodEnd.unrealized_journal_number}
                    </Link>
                  )}
                </div>

                {isLoading ? (
                  <Skeleton className='h-32 w-full' />
                ) : periodEnd?.unrealized_journal ? (
                  <div className='overflow-hidden rounded-xl border-2 shadow-sm'>
                    <table className='w-full'>
                      <thead className='bg-muted/50'>
                        <tr className='border-b-2'>
                          <th className='px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('account')}
                          </th>
                          <th className='px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('debit')}
                          </th>
                          <th className='px-6 py-4 text-right text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('credit')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className='divide-y'>
                        {periodEnd.unrealized_journal.details?.map(
                          (detail: GLJournalDetail) => (
                            <tr
                              key={detail.id}
                              className='transition-colors hover:bg-muted/30'
                            >
                              <td className='px-6 py-4'>
                                <div className='text-sm font-bold text-foreground'>
                                  {detail.account?.account_no || '-'}
                                </div>
                                <div className='mt-1 text-xs text-muted-foreground'>
                                  {detail.account?.name || '-'}
                                </div>
                              </td>
                              <td className='px-6 py-4 text-right font-mono text-base font-bold text-foreground'>
                                {Number(detail.debit_amount) > 0
                                  ? formatNumberDisplay(detail.debit_amount)
                                  : '-'}
                              </td>
                              <td className='px-6 py-4 text-right font-mono text-base font-bold text-foreground'>
                                {Number(detail.credit_amount) > 0
                                  ? formatNumberDisplay(detail.credit_amount)
                                  : '-'}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                      <tfoot className='bg-primary/5'>
                        <tr className='border-t-2 border-primary/20'>
                          <td className='px-6 py-4 text-right'>
                            <span className='text-xs font-medium italic text-muted-foreground'>
                              ({t('amount_in_idr')})
                            </span>
                          </td>
                          <td className='px-6 py-4 text-right font-mono text-lg font-bold text-foreground'>
                            {formatNumberDisplay(
                              periodEnd.unrealized_journal.total_debit,
                            )}
                          </td>
                          <td className='px-6 py-4 text-right font-mono text-lg font-bold text-foreground'>
                            {formatNumberDisplay(
                              periodEnd.unrealized_journal.total_credit,
                            )}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className='rounded-lg border-2 border-dashed border-stone-300 bg-stone-50 p-6 text-center dark:border-stone-700 dark:bg-stone-900'>
                    <FileText className='mx-auto h-8 w-8 text-stone-400' />
                    <p className='mt-2 text-sm text-muted-foreground'>
                      {t('no_revaluation_journal')}
                    </p>
                  </div>
                )}
              </div>

              {/* Soft Delete Indicator */}
              {periodEnd?.deleted_at && (
                <div className='flex items-center gap-2 rounded-lg border-2 border-red-500 bg-red-50 p-4 dark:border-red-600 dark:bg-red-950/30'>
                  <Trash2 className='h-5 w-5 text-red-600 dark:text-red-400' />
                  <span className='font-semibold text-red-900 dark:text-red-200'>
                    {t('this_record_is_deleted')}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className='flex h-64 flex-col items-center justify-center text-center'>
              <div className='rounded-full bg-muted p-4'>
                <FileText className='h-8 w-8 text-muted-foreground' />
              </div>
              <h3 className='mt-4 text-lg font-semibold'>
                {t('no_data_found')}
              </h3>
              <p className='text-sm text-muted-foreground'>
                {t('period_end_not_found_desc')}
              </p>
            </div>
          )}
        </div>

        {/* Actions Footer - Fixed */}
        <div className='flex justify-end gap-2 p-6 border-t bg-background'>
          <Button
            variant='default'
            onClick={() =>
              window.open(`/print/general_ledger/period_end/${id}`, '_blank')
            }
            disabled={isLoading || !periodEnd}
            className='h-11 px-6 font-semibold'
          >
            <Printer className='mr-2 h-4 w-4' />
            {t('print')}
          </Button>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            className='h-11 px-6 font-semibold'
          >
            {t('close')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PeriodEndDetailModal;
