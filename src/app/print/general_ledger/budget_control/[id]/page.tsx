'use client';

import { Printer } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetBudgetTargetById } from '@/hooks/general_ledger/new/account_budget/useGetBudgetTargetById';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

const PrintContent = () => {
  const { t } = useTranslation();
  const params = useParams();
  const budgetId = Number(params.id);

  const { data: budget, isLoading } = useGetBudgetTargetById(
    budgetId,
    !!budgetId,
  );
  const profile = useProfileStore(state => state.profile);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleString('id-ID'));
  }, []);

  const summary = useMemo(() => {
    if (!budget?.details) return null;

    let totalBudget = 0; // Initial
    let totalAdjusted = 0;
    let totalUsed = 0;

    const detailsWithCalcs = budget.details.map(d => {
      const initial = Number(d.amount_period);
      const adjusted = Number(d.adjusted_amount);
      const used = Number(d.used_amount);
      const remaining = adjusted - used;
      const variance = adjusted > 0 ? (used / adjusted) * 100 : 0;

      // Determine status
      let status: 'SAFE' | 'WARNING' | 'EXCEEDED' = 'SAFE';
      if (remaining < 0) status = 'EXCEEDED';
      else if (variance >= 80) status = 'WARNING';

      totalBudget += initial;
      totalAdjusted += adjusted;
      totalUsed += used;

      return {
        ...d,
        initial,
        adjusted,
        used,
        remaining,
        variance,
        status,
      };
    });

    return {
      totalBudget,
      totalAdjusted,
      totalUsed,
      totalRemaining: totalAdjusted - totalUsed,
      details: detailsWithCalcs,
    };
  }, [budget]);

  if (isLoading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('loading_report_data')}</div>
      </div>
    );
  }

  if (!budget || !summary) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('budget_not_found')}</div>
      </div>
    );
  }

  const getStatusBadge = (status: 'SAFE' | 'WARNING' | 'EXCEEDED') => {
    const config = {
      SAFE: { label: t('safe'), className: 'bg-green-100 text-green-800' },
      WARNING: {
        label: t('warning'),
        className: 'bg-yellow-100 text-yellow-800',
      },
      EXCEEDED: { label: t('exceeded'), className: 'bg-red-100 text-red-800' },
    };
    return config[status];
  };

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
              {t('budget_detail_report')}
            </h1>
            <p className='mt-1 text-sm text-stone-600'>
              {profile?.company_name || 'Company Name'}
            </p>
          </div>
          <div className='text-right'>
            <p className='text-sm font-semibold'>{t('generated_on')}</p>
            <p className='text-sm'>{currentDate}</p>
          </div>
        </div>
      </div>

      {/* Budget Info */}
      <div className='mb-6 space-y-4'>
        <div className='grid grid-cols-2 gap-4 border-2 border-stone-300 p-4'>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('period')}
            </p>
            <p className='text-base font-bold'>
              {formatPeriod(budget.budget_year, budget.budget_month)}
            </p>
          </div>
          <div>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('analyst')}
            </p>
            <p className='text-base'>{budget.analyst_name || '-'}</p>
          </div>
          <div className='col-span-2'>
            <p className='text-xs font-semibold uppercase text-stone-600'>
              {t('notes')}
            </p>
            <p className='text-sm'>{budget.notes || '-'}</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className='grid grid-cols-4 gap-3'>
          <div className='border-2 border-blue-200 bg-blue-50 p-3'>
            <p className='text-xs font-bold uppercase text-blue-600'>
              {t('total_initial_budget')}
            </p>
            <p className='mt-1 font-mono text-lg font-bold text-blue-700'>
              {formatNumberDisplay(summary.totalBudget)}
            </p>
          </div>
          <div className='border-2 border-indigo-200 bg-indigo-50 p-3'>
            <p className='text-xs font-bold uppercase text-indigo-600'>
              {t('total_realization')}
            </p>
            <p className='mt-1 font-mono text-lg font-bold text-indigo-700'>
              {formatNumberDisplay(summary.totalUsed)}
            </p>
          </div>
          <div className='border-2 border-green-200 bg-green-50 p-3'>
            <p className='text-xs font-bold uppercase text-green-600'>
              {t('total_remaining')}
            </p>
            <p className='mt-1 font-mono text-lg font-bold text-green-700'>
              {formatNumberDisplay(summary.totalRemaining)}
            </p>
          </div>
          <div className='border-2 border-orange-200 bg-orange-50 p-3'>
            <p className='text-xs font-bold uppercase text-orange-600'>
              {t('total_accounts')}
            </p>
            <p className='mt-1 font-mono text-lg font-bold text-orange-700'>
              {summary.details.length}
            </p>
          </div>
        </div>
      </div>

      {/* Budget Details Table */}
      <div className='w-full overflow-x-auto'>
        <table className='w-full border-collapse border border-black text-[11px]'>
          <thead>
            <tr className='bg-stone-100 print:bg-stone-200'>
              <th className='border border-black p-1.5 text-center'>#</th>
              <th className='border border-black p-1.5 text-left'>
                {t('account_code')}
              </th>
              <th className='border border-black p-1.5 text-left'>
                {t('account_name')}
              </th>
              <th className='border border-black p-1.5 text-right'>
                {t('initial_budget')}
              </th>
              <th className='border border-black p-1.5 text-right'>
                {t('adjusted_budget')}
              </th>
              <th className='border border-black p-1.5 text-right'>
                {t('realization')}
              </th>
              <th className='border border-black p-1.5 text-right'>
                {t('remaining')}
              </th>
              <th className='border border-black p-1.5 text-center'>%</th>
              <th className='border border-black p-1.5 text-center'>
                {t('status')}
              </th>
            </tr>
          </thead>
          <tbody>
            {summary.details.length > 0 ? (
              summary.details.map((detail, index) => {
                const statusInfo = getStatusBadge(detail.status);
                return (
                  <tr key={detail.id}>
                    <td className='border border-black p-1.5 text-center font-mono'>
                      {index + 1}
                    </td>
                    <td className='border border-black p-1.5 font-mono font-semibold'>
                      {detail.account?.account_code || '-'}
                    </td>
                    <td className='border border-black p-1.5'>
                      {detail.account?.account_name || '-'}
                    </td>
                    <td className='border border-black p-1.5 text-right font-mono'>
                      {formatNumberDisplay(detail.initial)}
                    </td>
                    <td className='border border-black p-1.5 text-right font-mono font-bold'>
                      {formatNumberDisplay(detail.adjusted)}
                    </td>
                    <td className='border border-black p-1.5 text-right font-mono'>
                      {formatNumberDisplay(detail.used)}
                    </td>
                    <td className='border border-black p-1.5 text-right font-mono font-bold'>
                      {formatNumberDisplay(detail.remaining)}
                    </td>
                    <td className='border border-black p-1.5 text-center font-mono font-semibold'>
                      {detail.variance.toFixed(1)}%
                    </td>
                    <td className='border border-black p-1.5 text-center'>
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={9} // Updated colspan (removed transfers columns)
                  className='border border-black p-4 text-center text-stone-500'
                >
                  {t('no_budget_details')}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className='bg-stone-100 font-bold print:bg-stone-200'>
              <td colSpan={3} className='border border-black p-1.5 text-right'>
                {t('total')}:
              </td>
              <td className='border border-black p-1.5 text-right font-mono'>
                {formatNumberDisplay(summary.totalBudget)}
              </td>
              <td className='border border-black p-1.5 text-right font-mono font-bold'>
                {formatNumberDisplay(summary.totalAdjusted)}
              </td>
              <td className='border border-black p-1.5 text-right font-mono'>
                {formatNumberDisplay(summary.totalUsed)}
              </td>
              <td className='border border-black p-1.5 text-right font-mono font-bold'>
                {formatNumberDisplay(summary.totalRemaining)}
              </td>
              <td colSpan={2} className='border border-black p-1.5'></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Footer */}
      <div className='mt-8 border-t-2 border-black pt-4 text-xs text-stone-600'>
        <p>
          Generated by ERP System | {currentDate} | Budget ID: {budget.id}
        </p>
      </div>
    </div>
  );
};

export default function SingleBudgetPrintPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PrintContent />
    </Suspense>
  );
}
