'use client';

import { format } from 'date-fns';
import { Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllBudgetTransfers } from '@/hooks/general_ledger/new/account_budget/useGetAllBudgetTransfers';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { getMonthName } from '@/helpers/utils/general_ledger/budget-period';

const PrintContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();

  const year = searchParams.get('year');

  const { data: response, isLoading } = useGetAllBudgetTransfers({
    transfer_year: year ? Number(year) : undefined,
    per_page: '-1', // API expects string for -1? Check types.ts. Params say `per_page?: string`.
  });

  const data = response?.data ?? [];
  const profile = useProfileStore(state => state.profile);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleString('id-ID'));
  }, []);

  if (isLoading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('loading_report_data')}</div>
      </div>
    );
  }

  const totalTransferred = data.reduce(
    (sum, t) => sum + Number(t.transfer_amount),
    0,
  );

  return (
    <div className='min-h-screen bg-white p-8 font-serif text-black print:p-0'>
      {/* Print Controls */}
      <div className='mb-8 flex justify-end print:hidden'>
        <Button
          onClick={() => window.print()}
          className='flex items-center gap-2'
        >
          <Printer className='h-4 w-4' />
          {t('print_report')}
        </Button>
      </div>

      {/* Report Header */}
      <div className='mb-8 border-b-2 border-black pb-4'>
        <div className='flex items-start justify-between'>
          <div>
            <h1 className='text-2xl font-bold uppercase tracking-wide'>
              {t('budget_transfer_report')}
            </h1>
            <p className='mt-1 text-sm text-stone-600'>
              {profile?.company_name || 'Company Name'}
            </p>
            {year && <p className='mt-1 text-sm font-semibold'>Year: {year}</p>}
          </div>
          <div className='text-right'>
            <p className='text-sm font-semibold'>{t('generated_on')}</p>
            <p className='text-sm'>{currentDate}</p>
          </div>
        </div>
      </div>

      {/* Report Table */}
      <div className='w-full overflow-x-auto'>
        <table className='w-full border-collapse border border-black text-xs'>
          <thead>
            <tr className='bg-stone-100 print:bg-stone-200'>
              <th className='border border-black p-2'>#</th>
              <th className='border border-black p-2 text-left'>
                {t('transaction_number')}
              </th>
              <th className='border border-black p-2 text-left'>{t('date')}</th>
              <th className='border border-black p-2 text-left'>{t('from')}</th>
              <th className='border border-black p-2 text-left'>{t('to')}</th>
              <th className='border border-black p-2 text-right'>
                {t('amount')}
              </th>
              <th className='border border-black p-2 text-left'>
                {t('description')}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((transfer, index) => (
              <tr key={transfer.id}>
                <td className='border border-black p-2 text-center'>
                  {index + 1}
                </td>
                <td className='border border-black p-2 font-mono text-xs'>
                  {transfer.transaction_number}
                </td>
                <td className='border border-black p-2'>
                  {format(new Date(transfer.trans_date), 'dd MMM yyyy')}
                </td>
                <td className='border border-black p-2'>
                  <div className='font-semibold'>
                    {getMonthName(transfer.from_month)}
                  </div>
                  <div className='text-xs'>
                    {transfer.from_account?.account_code ||
                      `ID: ${transfer.from_account_id}`}
                  </div>
                  {transfer.from_account?.account_name && (
                    <div className='text-xs text-stone-600'>
                      {transfer.from_account.account_name}
                    </div>
                  )}
                </td>
                <td className='border border-black p-2'>
                  <div className='font-semibold'>
                    {getMonthName(transfer.to_month)}
                  </div>
                  <div className='text-xs'>
                    {transfer.to_account?.account_code ||
                      `ID: ${transfer.to_account_id}`}
                  </div>
                  {transfer.to_account?.account_name && (
                    <div className='text-xs text-stone-600'>
                      {transfer.to_account.account_name}
                    </div>
                  )}
                </td>
                <td className='border border-black p-2 text-right font-mono font-semibold'>
                  {formatNumberDisplay(transfer.transfer_amount)}
                </td>
                <td className='border border-black p-2 text-xs'>
                  {transfer.description || '-'}
                </td>
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className='border border-black p-4 text-center text-stone-500'
                >
                  {t('no_transfer_data')}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className='bg-stone-100 font-bold'>
              <td colSpan={5} className='border border-black p-2 text-right'>
                {t('total_transferred')}:
              </td>
              <td className='border border-black p-2 text-right font-mono'>
                {formatNumberDisplay(totalTransferred)}
              </td>
              <td className='border border-black p-2'></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Footer */}
      <div className='mt-8 border-t-2 border-black pt-4 text-xs text-stone-600'>
        <p>
          Generated by ERP System | {currentDate} | {data.length} transfer(s)
        </p>
      </div>
    </div>
  );
};

export default function BudgetTransferListPrintPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PrintContent />
    </Suspense>
  );
}
