'use client';

import { format } from 'date-fns';
import { Printer } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllBudgetTransfers } from '@/hooks/general_ledger/new/account_budget/useGetAllBudgetTransfers';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { getMonthName } from '@/helpers/utils/general_ledger/budget-period';

const PrintContent = () => {
  const { t } = useTranslation();
  const params = useParams();
  const transferId = Number(params.id);

  const { data: response, isLoading } = useGetAllBudgetTransfers({
    per_page: '-1',
  });

  const transfer = response?.data?.find(tr => tr.id === transferId);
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

  if (!transfer) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('transfer_not_found')}</div>
      </div>
    );
  }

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
              {t('budget_transfer_detail')}
            </h1>
            <p className='mt-1 text-sm text-stone-600'>
              {profile?.company_name || 'Company Name'}
            </p>
            <p className='mt-1 text-sm font-mono font-semibold'>
              {transfer.transaction_number}
            </p>
          </div>
          <div className='text-right'>
            <p className='text-sm font-semibold'>{t('generated_on')}</p>
            <p className='text-sm'>{currentDate}</p>
          </div>
        </div>
      </div>

      {/* Transfer Info */}
      <div className='mb-6 space-y-4'>
        <div className='grid grid-cols-2 gap-4 border-2 border-stone-300 p-4'>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('transaction_number')}
            </p>
            <p className='font-mono text-base font-bold'>
              {transfer.transaction_number}
            </p>
          </div>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('date')}
            </p>
            <p className='text-base'>
              {format(new Date(transfer.trans_date), 'dd MMMM yyyy')}
            </p>
          </div>
        </div>

        {/* From/To Grid */}
        <div className='grid grid-cols-2 gap-4'>
          {/* From */}
          <div className='border-2 border-stone-300 p-4'>
            <h3 className='mb-3 text-sm font-bold uppercase text-stone-700'>
              {t('from_budget')}
            </h3>
            <div className='space-y-2'>
              <div>
                <p className='text-xs font-semibold text-stone-600'>
                  {t('period')}
                </p>
                <p className='text-base font-semibold'>
                  {getMonthName(transfer.from_month)} {transfer.transfer_year}
                </p>
              </div>
              <div>
                <p className='text-xs font-semibold text-stone-600'>
                  {t('account')}
                </p>
                <p className='font-mono text-sm font-bold'>
                  {transfer.from_account?.account_code ||
                    `ID: ${transfer.from_account_id}`}
                </p>
                {transfer.from_account?.account_name && (
                  <p className='text-sm text-stone-600'>
                    {transfer.from_account.account_name}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* To */}
          <div className='border-2 border-stone-300 p-4'>
            <h3 className='mb-3 text-sm font-bold uppercase text-stone-700'>
              {t('to_budget')}
            </h3>
            <div className='space-y-2'>
              <div>
                <p className='text-xs font-semibold text-stone-600'>
                  {t('period')}
                </p>
                <p className='text-base font-semibold'>
                  {getMonthName(transfer.to_month)} {transfer.transfer_year}
                </p>
              </div>
              <div>
                <p className='text-xs font-semibold text-stone-600'>
                  {t('account')}
                </p>
                <p className='font-mono text-sm font-bold'>
                  {transfer.to_account?.account_code ||
                    `ID: ${transfer.to_account_id}`}
                </p>
                {transfer.to_account?.account_name && (
                  <p className='text-sm text-stone-600'>
                    {transfer.to_account.account_name}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Amount & Description */}
        <div className='border-2 border-stone-300 p-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <p className='text-xs font-semibold uppercase text-stone-600'>
                {t('transfer_amount')}
              </p>
              <p className='text-2xl font-mono font-bold text-orange-600'>
                {formatNumberDisplay(Number(transfer.transfer_amount))}
              </p>
            </div>
            <div>
              <p className='text-xs font-semibold uppercase text-stone-600'>
                {t('description')}
              </p>
              <p className='text-sm'>{transfer.description || '-'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className='mt-8 border-t-2 border-black pt-4 text-xs text-stone-600'>
        <p>
          Generated by ERP System | {currentDate} | Transfer ID: {transfer.id}
        </p>
      </div>
    </div>
  );
};

export default function SingleTransferPrintPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PrintContent />
    </Suspense>
  );
}
