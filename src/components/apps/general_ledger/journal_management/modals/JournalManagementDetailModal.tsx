import dayjs from 'dayjs';
import {
  Calendar,
  CreditCard,
  FileText,
  Link2,
  Paperclip,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import {
  type GLJournalVoucher,
  useGetJournalVoucherById,
} from '@/hooks/general_ledger/new/journal';

import JournalStatusBadge from '@/components/apps/general_ledger/journal_management/journal-status-badge';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

interface JournalDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: number | null;
}

const JournalDetailModal: React.FC<JournalDetailModalProps> = ({
  open,
  onOpenChange,
  id,
}) => {
  const { t } = useTranslation();
  const { data: journalRaw, isLoading } = useGetJournalVoucherById(id ?? 0, {
    enabled: !!id && open,
  });

  const journal = journalRaw as
    | (GLJournalVoucher & {
        ref?: string;
        attachments?: Array<{ url: string; name?: string }>;
        // Legacy support if backend still sends detail_list instead of details
        detail_list?: GLJournalVoucher['details'];
      })
    | undefined;

  // Helper to get details regardless of naming
  const journalDetails = journal?.details || journal?.detail_list || [];

  // Helper for balance check
  const isBalanced = journal
    ? Math.abs(Number(journal.total_debit) - Number(journal.total_credit)) <=
      0.01
    : false;

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0'>
        <DialogHeader className='space-y-3 border-b p-6 pb-4 shrink-0'>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10'>
              <FileText className='h-5 w-5 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-gray-900 dark:text-gray-50'>
                {t('journal_details')}
              </DialogTitle>
              <p className='text-sm font-medium text-gray-600 dark:text-gray-300'>
                {journal?.transaction_number || '-'}
              </p>
            </div>
            <div className='ml-auto flex gap-2'>
              {journal?.is_deleted && (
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
            <div className='space-y-6'>
              <div className='grid grid-cols-2 gap-4'>
                <Skeleton className='h-32 w-full rounded-xl' />
                <Skeleton className='h-32 w-full rounded-xl' />
              </div>
              <Skeleton className='h-64 w-full rounded-xl' />
            </div>
          ) : journal ? (
            <div className='space-y-6'>
              {/* Transaction Info Cards */}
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
                    <p className='mt-1 text-base font-bold text-foreground'>
                      {journal.transaction_number}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <TrendingUp className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('status')}
                    </p>
                    <div className='mt-1 flex items-center gap-2'>
                      <JournalStatusBadge
                        postStatus={journal.status === 'POSTED'}
                      />
                      {isBalanced && (
                        <Badge
                          variant='outline'
                          className='border-green-600 bg-green-50 text-green-700 dark:border-green-500 dark:bg-green-950 dark:text-green-400'
                        >
                          Balanced
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>

                {/* Date */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <Calendar className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('trans_date')}
                    </p>
                    <p className='mt-1 text-base font-semibold text-foreground'>
                      {journal.trans_date
                        ? dayjs(journal.trans_date).format('DD MMMM YYYY')
                        : '-'}
                    </p>
                  </div>
                </div>

                {/* Transaction Type */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <CreditCard className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('transaction_type')}
                    </p>
                    <p className='mt-1 text-base font-semibold text-foreground'>
                      {journal.source_type?.name ||
                        journal.source_transaction_type ||
                        '-'}
                    </p>
                  </div>
                </div>

                {/* Reference */}
                <div className='flex items-start gap-3'>
                  <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                    <Link2 className='h-4 w-4 text-primary' />
                  </div>
                  <div className='flex-1'>
                    <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                      {t('reference_number')}
                    </p>
                    <p className='mt-1 text-base font-semibold text-foreground'>
                      {journal.external_reference || '-'}
                    </p>
                  </div>
                </div>

                {/* Numbering Format (If available) */}
                {journal.numbering_format && (
                  <div className='flex items-start gap-3'>
                    <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10'>
                      <FileText className='h-4 w-4 text-primary' />
                    </div>
                    <div className='flex-1'>
                      <p className='text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                        {t('numbering_format')}
                      </p>
                      <p className='mt-1 text-sm font-semibold text-foreground'>
                        {journal.numbering_format.name}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description Box */}
              {journal.description && (
                <div className='rounded-xl border-2 bg-gradient-to-br from-background to-muted/10 p-5 shadow-sm'>
                  <div className='mb-3 flex items-center gap-2'>
                    <FileText className='h-4 w-4 text-primary' />
                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                      {t('description')}
                    </p>
                  </div>
                  <p className='text-base leading-relaxed text-foreground'>
                    {journal.description}
                  </p>
                </div>
              )}

              {/* Attachments Section */}
              {journal.documents && journal.documents.length > 0 && (
                <div className='rounded-xl border-2 border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                  <div className='mb-4 flex items-center gap-2 border-b border-stone-100 pb-2 dark:border-stone-800'>
                    <Paperclip className='h-4 w-4 text-orange-600 dark:text-orange-400' />
                    <p className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
                      {t('attachments')} ({journal.documents.length})
                    </p>
                  </div>
                  <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
                    {journal.documents.map((doc, index) => (
                      <a
                        key={index}
                        href={doc.cloudinary_url}
                        target='_blank'
                        rel='noopener noreferrer'
                        className='group flex items-center gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 transition-all hover:border-orange-200 hover:bg-orange-50 hover:shadow-sm dark:border-stone-800 dark:bg-stone-900 dark:hover:border-orange-900/50 dark:hover:bg-orange-900/20'
                      >
                        <div className='flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-stone-900/5 group-hover:bg-orange-100 dark:bg-stone-800 dark:ring-white/10 dark:group-hover:bg-orange-900/30'>
                          <FileText className='h-5 w-5 text-stone-400 group-hover:text-orange-600 dark:text-stone-500 dark:group-hover:text-orange-400' />
                        </div>
                        <div className='flex-1 overflow-hidden'>
                          <p className='truncate text-sm font-medium text-stone-900 group-hover:text-orange-700 dark:text-stone-100 dark:group-hover:text-orange-300'>
                            {doc.original_filename ||
                              `${t('document')} ${index + 1}`}
                          </p>
                          <p className='truncate text-xs text-stone-500 group-hover:text-orange-600/80 dark:text-stone-400 dark:group-hover:text-orange-400/80'>
                            {t('click_to_view')}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <Separator className='my-6' />

              {/* Journal Lines Table */}
              <div>
                <div className='mb-4 flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <CreditCard className='h-4 w-4 text-primary' />
                    <p className='text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
                      {t('journal_lines')}
                    </p>
                  </div>
                  <Badge variant='secondary' className='text-xs'>
                    {t('total_records')}: {journalDetails.length || 0}
                  </Badge>
                </div>

                <div className='overflow-hidden rounded-xl border-2 shadow-sm'>
                  <div className='overflow-x-auto'>
                    <table className='w-full'>
                      <thead className='bg-muted/50'>
                        <tr className='border-b-2'>
                          <th className='px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-foreground w-[60px]'>
                            {t('no')}
                          </th>
                          <th className='px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-foreground min-w-[200px]'>
                            {t('account')}
                          </th>
                          <th className='px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-foreground min-w-[200px]'>
                            {t('line_description')}
                          </th>
                          <th className='px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-foreground'>
                            {t('subsidiary')}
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
                        {journalDetails.map((line, idx) => (
                          <tr
                            key={idx}
                            className='transition-colors hover:bg-muted/30'
                          >
                            <td className='px-6 py-4 text-center text-sm font-semibold text-foreground'>
                              {line.sequence || idx + 1}
                            </td>
                            <td className='px-6 py-4'>
                              <div className='flex flex-col'>
                                <span className='text-sm font-bold text-foreground'>
                                  {line.account?.account_no || '-'}
                                </span>
                                <span className='text-xs text-muted-foreground'>
                                  {line.account?.name || '-'}
                                </span>
                              </div>
                            </td>
                            <td className='px-6 py-4 text-sm text-muted-foreground'>
                              {line.memo || '-'}
                            </td>
                            <td className='px-6 py-4 text-center'>
                              {line.subsidiary_id ? (
                                <div className='flex flex-col items-center gap-1'>
                                  <Badge
                                    variant='outline'
                                    className='text-[10px] h-5 px-1'
                                  >
                                    {line.subsidiary_type}
                                  </Badge>
                                  <span className='text-xs text-foreground font-medium truncate max-w-[120px]'>
                                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                    {(line as any).subsidiary_name ||
                                      line.subsidiary_id}
                                  </span>
                                </div>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className='px-6 py-4 text-right text-base font-bold text-foreground'>
                              {Number(line.debit_amount) > 0 ? (
                                <span className='text-blue-600 dark:text-blue-400'>
                                  {formatNumberDisplay(line.debit_amount)}
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className='px-6 py-4 text-right text-base font-bold text-foreground'>
                              {Number(line.credit_amount) > 0 ? (
                                <span className='text-red-600 dark:text-red-400'>
                                  {formatNumberDisplay(line.credit_amount)}
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Amount Summary Cards */}
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                {/* Total Debit */}
                <div className='rounded-xl border-2 bg-gradient-to-br from-blue-50 to-blue-100/50 p-5 shadow-sm dark:from-blue-950/30 dark:to-blue-900/20'>
                  <div className='mb-3 flex items-center gap-2'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500'>
                      <Wallet className='h-4 w-4 text-white' />
                    </div>
                    <p className='text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-blue-400'>
                      {t('total_debit')}
                    </p>
                  </div>
                  <p className='text-2xl font-bold text-blue-900 dark:text-blue-100'>
                    {formatNumberDisplay(journal.total_debit || 0)}
                  </p>
                </div>

                {/* Total Credit */}
                <div className='rounded-xl border-2 bg-gradient-to-br from-red-50 to-red-100/50 p-5 shadow-sm dark:from-red-950/30 dark:to-red-900/20'>
                  <div className='mb-3 flex items-center gap-2'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-red-600 dark:bg-red-500'>
                      <CreditCard className='h-4 w-4 text-white' />
                    </div>
                    <p className='text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-400'>
                      {t('total_credit')}
                    </p>
                  </div>
                  <p className='text-2xl font-bold text-red-900 dark:text-red-100'>
                    {formatNumberDisplay(journal.total_credit || 0)}
                  </p>
                </div>

                {/* Difference / Balance */}
                <div
                  className={`rounded-xl border-2 p-5 shadow-sm ${
                    Math.abs(
                      (Number(journal.total_debit) || 0) -
                        (Number(journal.total_credit) || 0),
                    ) > 0.01
                      ? 'bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/30 dark:to-amber-900/20'
                      : 'bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/30 dark:to-emerald-900/20'
                  }`}
                >
                  <div className='mb-3 flex items-center gap-2'>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        Math.abs(
                          (Number(journal.total_debit) || 0) -
                            (Number(journal.total_credit) || 0),
                        ) > 0.01
                          ? 'bg-amber-600 dark:bg-amber-500'
                          : 'bg-emerald-600 dark:bg-emerald-500'
                      }`}
                    >
                      <TrendingUp className='h-4 w-4 text-white' />
                    </div>
                    <p
                      className={`text-xs font-bold uppercase tracking-wide ${
                        Math.abs(
                          (Number(journal.total_debit) || 0) -
                            (Number(journal.total_credit) || 0),
                        ) > 0.01
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-emerald-700 dark:text-emerald-400'
                      }`}
                    >
                      {t('difference')}
                    </p>
                  </div>
                  <p
                    className={`text-2xl font-bold ${
                      Math.abs(
                        (Number(journal.total_debit) || 0) -
                          (Number(journal.total_credit) || 0),
                      ) > 0.01
                        ? 'text-amber-900 dark:text-amber-100'
                        : 'text-emerald-900 dark:text-emerald-100'
                    }`}
                  >
                    {formatNumberDisplay(
                      Math.abs(
                        (Number(journal.total_debit) || 0) -
                          (Number(journal.total_credit) || 0),
                      ),
                    )}
                  </p>
                </div>
              </div>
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
                {t('journal_not_found_desc')}
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default JournalDetailModal;
