import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetTransactionNumberingUsage } from '@/hooks/general_ledger/new/transaction_numbering/useGetTransactionNumberingUsage';

import JournalStatusBadge from '@/components/apps/general_ledger/journal_management/journal-status-badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface UsageHistoryTabProps {
  numberingId: number;
}

export const UsageHistoryTab: React.FC<UsageHistoryTabProps> = ({
  numberingId,
}) => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<number>(currentYear);
  const [page, setPage] = useState(1);
  const perPage = 10;

  const { data, isLoading } = useGetTransactionNumberingUsage(numberingId, {
    year,
    page,
    per_page: perPage,
  });

  const usageData = data?.data || [];
  const meta = data?.meta;

  return (
    <div className='space-y-6'>
      {/* Header & Filter */}
      <div className='flex items-center justify-between'>
        <h3 className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
          {t('transaction_history')}
        </h3>
        <div className='flex items-center gap-2'>
          <Label className='text-xs font-medium text-stone-500'>
            {t('filter_year')}
          </Label>
          <Select
            value={year.toString()}
            onValueChange={val => {
              setYear(parseInt(val));
              setPage(1);
            }}
          >
            <SelectTrigger className='h-8 w-24 text-xs'>
              <SelectValue placeholder={t('year')} />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }).map((_, i) => {
                const y = currentYear - 2 + i;
                return (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className='rounded-xl border border-stone-200 overflow-hidden dark:border-stone-800'>
        <Table>
          <TableHeader className='bg-stone-50 dark:bg-stone-900/50'>
            <TableRow>
              <TableHead className='w-[180px]'>{t('transaction_no')}</TableHead>
              <TableHead className='w-[120px]'>{t('date')}</TableHead>
              <TableHead>{t('description')}</TableHead>
              <TableHead className='w-[100px] text-right'>
                {t('status')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className='h-4 w-32' />
                  </TableCell>
                  <TableCell>
                    <Skeleton className='h-4 w-24' />
                  </TableCell>
                  <TableCell>
                    <Skeleton className='h-4 w-full' />
                  </TableCell>
                  <TableCell>
                    <Skeleton className='h-4 w-16 ml-auto' />
                  </TableCell>
                </TableRow>
              ))
            ) : usageData.length > 0 ? (
              usageData.map((item, idx) => (
                <TableRow key={idx}>
                  <TableCell className='font-mono font-medium text-stone-900 dark:text-stone-100'>
                    {item.transaction_number}
                  </TableCell>
                  <TableCell className='text-stone-600 dark:text-stone-400'>
                    {new Date(item.transaction_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className='text-stone-600 dark:text-stone-400 max-w-[300px] truncate'>
                    {item.description}
                  </TableCell>
                  <TableCell className='text-right'>
                    <div className='flex justify-end'>
                      <JournalStatusBadge
                        postStatus={item.status === 'POSTED'}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className='h-32 text-center text-stone-500'
                >
                  {t('no_transactions_found')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {meta && meta.total_pages > 1 && (
        <div className='flex items-center justify-between border-t border-stone-100 pt-4 dark:border-stone-800'>
          <p className='text-xs text-stone-500'>
            {t('showing_records', {
              start: (page - 1) * perPage + 1,
              end: Math.min(page * perPage, meta.total),
              total: meta.total,
            })}
          </p>
          <div className='flex gap-2'>
            <Button
              variant='outline'
              size='sm'
              disabled={page <= 1 || isLoading}
              onClick={() => setPage(p => p - 1)}
              className='h-8 px-3 text-xs'
            >
              {t('previous')}
            </Button>
            <Button
              variant='outline'
              size='sm'
              disabled={page >= meta.total_pages || isLoading}
              onClick={() => setPage(p => p + 1)}
              className='h-8 px-3 text-xs'
            >
              {t('next')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
