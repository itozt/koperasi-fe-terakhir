'use client';

import { Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetBudgetMonitoring } from '@/hooks/general_ledger/new/account_budget/useGetBudgetMonitoring';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

const PrintContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();

  const year = Number(searchParams.get('year')) || new Date().getFullYear();
  const month = Number(searchParams.get('month')) || new Date().getMonth() + 1;

  const { data: monitoringResponse, isLoading } = useGetBudgetMonitoring({
    budget_year: year,
    budget_month: month,
    page: 1,
    per_page: '1000', // Fetch large batch for print report
  });

  const data = React.useMemo(
    () => monitoringResponse?.data ?? [],
    [monitoringResponse],
  );

  // Calculate summary locally since API doesn't provide it yet
  const summary = React.useMemo(() => {
    if (!data.length) return null;
    const total_budget = data.reduce(
      (acc, item) => acc + Number(item.adjusted_amount),
      0,
    );
    const total_used = data.reduce(
      (acc, item) => acc + Number(item.used_amount),
      0,
    );
    const total_remaining = data.reduce(
      (acc, item) => acc + Number(item.available_budget),
      0,
    );
    const average_usage_percent =
      total_budget > 0 ? (total_used / total_budget) * 100 : 0;

    return {
      total_budget,
      total_used,
      total_remaining,
      average_usage_percent,
    };
  }, [data]);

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
              {t('budget_monitoring_report')}
            </h1>
            <p className='mt-1 text-sm text-stone-600'>
              {profile?.company_name || 'Company Name'}
            </p>
            <p className='mt-1 text-sm font-semibold'>
              Period: {formatPeriod(year, month)}
            </p>
          </div>
          <div className='text-right'>
            <p className='text-sm font-semibold'>{t('generated_on')}</p>
            <p className='text-sm'>{currentDate}</p>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className='mb-6 grid grid-cols-4 gap-4 border-2 border-stone-300 p-4'>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('total_budget')}
            </p>
            <p className='text-lg font-bold'>
              {formatNumberDisplay(summary.total_budget)}
            </p>
          </div>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('total_used')}
            </p>
            <p className='text-lg font-bold'>
              {formatNumberDisplay(summary.total_used)}
            </p>
          </div>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('total_remaining')}
            </p>
            <p className='text-lg font-bold'>
              {formatNumberDisplay(summary.total_remaining)}
            </p>
          </div>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('average_usage')}
            </p>
            <p className='text-lg font-bold'>
              {summary.average_usage_percent.toFixed(1)}%
            </p>
          </div>
        </div>
      )}

      {/* Report Table */}
      <div className='w-full overflow-x-auto'>
        <table className='w-full border-collapse border border-black text-xs'>
          <thead>
            <tr className='bg-stone-100 print:bg-stone-200'>
              <th className='border border-black p-2 text-left'>
                {t('account')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('budget_initial')}
              </th>
              {/* API items do not provide transfer breakdown yet */}
              {/* <th className='border border-black p-2 text-right'>
                {t('transfer_in')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('transfer_out')}
              </th> */}
              <th className='border border-black p-2 text-right'>
                {t('budget_adjusted')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('realization')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('remaining')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('usage')} %
              </th>
              <th className='border border-black p-2'>{t('status')}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr key={index}>
                <td className='border border-black p-2'>
                  <div className='font-mono font-semibold'>
                    {item.account_code || `ID: ${item.account_id}`}
                  </div>
                  <div className='text-stone-600'>{item.account_name}</div>
                </td>
                <td className='border border-black p-2 text-right font-mono'>
                  {formatNumberDisplay(Number(item.amount_period))}
                </td>
                {/* <td className='border border-black p-2 text-right font-mono'>
                  {item.transfer_in > 0
                    ? formatNumberDisplay(item.transfer_in)
                    : '-'}
                </td>
                <td className='border border-black p-2 text-right font-mono'>
                  {item.transfer_out > 0
                    ? formatNumberDisplay(item.transfer_out)
                    : '-'}
                </td> */}
                <td className='border border-black p-2 text-right font-mono font-semibold'>
                  {formatNumberDisplay(Number(item.adjusted_amount))}
                </td>
                <td className='border border-black p-2 text-right font-mono'>
                  {formatNumberDisplay(Number(item.used_amount))}
                </td>
                <td className='border border-black p-2 text-right font-mono font-semibold'>
                  {formatNumberDisplay(Number(item.available_budget))}
                </td>
                <td className='border border-black p-2 text-right font-mono font-bold'>
                  {Number(item.utilization_rate).toFixed(1)}%
                </td>
                <td className='border border-black p-2 text-center'>
                  {item.is_over_budget
                    ? t('status_exceeded')
                    : Number(item.utilization_rate) >= 80
                      ? t('status_warning')
                      : t('status_safe')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className='mt-8 border-t-2 border-black pt-4 text-xs text-stone-600'>
        <p>Generated by ERP System | {currentDate} | Page 1 of 1</p>
      </div>
    </div>
  );
};

export default function BudgetMonitoringPrintPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PrintContent />
    </Suspense>
  );
}
