'use client';

import { Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllBudgetTargets } from '@/hooks/general_ledger/new/account_budget/useGetAllBudgetTargets';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

const PrintContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();

  const year = searchParams.get('year');
  const month = searchParams.get('month');

  const { data: response, isLoading } = useGetAllBudgetTargets({
    budget_year: year ? Number(year) : undefined,
    budget_month: month ? Number(month) : undefined,
    per_page: '1000', // Fetch large batch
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
              {t('budget_list_report')}
            </h1>
            <p className='mt-1 text-sm text-stone-600'>
              {profile?.company_name || 'Company Name'}
            </p>
            {year && month && (
              <p className='mt-1 text-sm font-semibold'>
                Period: {formatPeriod(Number(year), Number(month))}
              </p>
            )}
          </div>
          <div className='text-right'>
            <p className='text-sm font-semibold'>{t('generated_on')}</p>
            <p className='text-sm'>{currentDate}</p>
          </div>
        </div>
      </div>

      {/* Report Table */}
      <div className='w-full overflow-x-auto'>
        <table className='w-full border-collapse border border-black text-sm'>
          <thead>
            <tr className='bg-stone-100 print:bg-stone-200'>
              <th className='border border-black p-2 text-center'>#</th>
              <th className='border border-black p-2 text-left'>
                {t('period')}
              </th>
              <th className='border border-black p-2 text-left'>
                {t('analyst')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('total_accounts')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('initial_budget')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('adjusted_budget')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('realization')}
              </th>
              <th className='border border-black p-2 text-right'>
                {t('remaining')}
              </th>
              <th className='border border-black p-2 text-left'>
                {t('notes')}
              </th>
            </tr>
          </thead>
          <tbody>
            {data && data.length > 0 ? (
              data.map((budget, index) => {
                const totalInitial =
                  budget.details?.reduce(
                    (sum, d) => sum + Number(d.amount_period || 0),
                    0,
                  ) || 0;

                const totalAdjusted =
                  budget.details?.reduce(
                    (sum, d) => sum + Number(d.adjusted_amount || 0),
                    0,
                  ) || 0;

                const totalUsed =
                  budget.details?.reduce(
                    (sum, d) => sum + Number(d.used_amount || 0),
                    0,
                  ) || 0;

                const totalRemaining = totalAdjusted - totalUsed;

                return (
                  <tr key={budget.id}>
                    <td className='border border-black p-2 text-center font-mono'>
                      {index + 1}
                    </td>
                    <td className='border border-black p-2 font-mono font-semibold'>
                      {formatPeriod(budget.budget_year, budget.budget_month)}
                    </td>
                    <td className='border border-black p-2'>
                      {budget.analyst_name || '-'}
                    </td>
                    <td className='border border-black p-2 text-center font-mono font-semibold'>
                      {budget.details?.length || 0}
                    </td>
                    <td className='border border-black p-2 text-right font-mono'>
                      {formatNumberDisplay(totalInitial)}
                    </td>
                    <td className='border border-black p-2 text-right font-mono font-semibold'>
                      {formatNumberDisplay(totalAdjusted)}
                    </td>
                    <td className='border border-black p-2 text-right font-mono'>
                      {formatNumberDisplay(totalUsed)}
                    </td>
                    <td className='border border-black p-2 text-right font-mono font-bold'>
                      {formatNumberDisplay(totalRemaining)}
                    </td>
                    <td className='border border-black p-2 text-xs'>
                      {budget.notes || '-'}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={9}
                  className='border border-black p-4 text-center text-stone-500'
                >
                  {t('no_data_available')}
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className='bg-stone-100 font-bold print:bg-stone-200'>
              <td colSpan={4} className='border border-black p-2 text-right'>
                {t('grand_total')}:
              </td>
              <td className='border border-black p-2 text-right font-mono'>
                {formatNumberDisplay(
                  data.reduce((sum, b) => {
                    const budgetTotal =
                      b.details?.reduce(
                        (s, d) => s + Number(d.amount_period || 0),
                        0,
                      ) || 0;
                    return sum + budgetTotal;
                  }, 0),
                )}
              </td>
              <td className='border border-black p-2 text-right font-mono'>
                {formatNumberDisplay(
                  data.reduce((sum, b) => {
                    const budgetTotal =
                      b.details?.reduce(
                        (s, d) => s + Number(d.adjusted_amount || 0),
                        0,
                      ) || 0;
                    return sum + budgetTotal;
                  }, 0),
                )}
              </td>
              <td className='border border-black p-2 text-right font-mono'>
                {formatNumberDisplay(
                  data.reduce((sum, b) => {
                    const budgetTotal =
                      b.details?.reduce(
                        (s, d) => s + Number(d.used_amount || 0),
                        0,
                      ) || 0;
                    return sum + budgetTotal;
                  }, 0),
                )}
              </td>
              <td className='border border-black p-2 text-right font-mono'>
                {formatNumberDisplay(
                  data.reduce((sum, b) => {
                    const totalAdjusted =
                      b.details?.reduce(
                        (s, d) => s + Number(d.adjusted_amount || 0),
                        0,
                      ) || 0;
                    const totalUsed =
                      b.details?.reduce(
                        (s, d) => s + Number(d.used_amount || 0),
                        0,
                      ) || 0;
                    return sum + (totalAdjusted - totalUsed);
                  }, 0),
                )}
              </td>
              <td className='border border-black p-2'></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Footer */}
      <div className='mt-8 border-t-2 border-black pt-4 text-xs text-stone-600'>
        <p>
          Generated by ERP System | {currentDate} | {data.length} budget(s)
        </p>
      </div>
    </div>
  );
};

export default function BudgetListPrintPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PrintContent />
    </Suspense>
  );
}
