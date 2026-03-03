'use client';

import { Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllJournalVouchers } from '@/hooks/general_ledger/new/journal/useGetAllJournalVouchers';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

const PrintContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();

  // Extract filters from URL
  const filterPostStatus = searchParams.get('post_status');
  const filterStatus = searchParams.get('status');
  const filterTab = searchParams.get('tab');
  const filterSearch = searchParams.get('search');

  // Determine status from various possible params
  let statusParam: 'DRAFT' | 'POSTED' | 'VOID' | undefined = undefined;

  if (filterStatus) {
    if (['DRAFT', 'POSTED', 'VOID'].includes(filterStatus)) {
      statusParam = filterStatus as 'DRAFT' | 'POSTED' | 'VOID';
    }
  } else if (filterTab) {
    if (filterTab === 'draft') statusParam = 'DRAFT';
    else if (filterTab === 'posted') statusParam = 'POSTED';
    else if (filterTab === 'void') statusParam = 'VOID';
  } else if (filterPostStatus) {
    if (filterPostStatus === 'true') statusParam = 'POSTED';
    else if (filterPostStatus === 'false') statusParam = 'DRAFT';
  }

  const { data: response, isLoading } = useGetAllJournalVouchers({
    per_page: 'all', // Fetch all records for printing
    status: statusParam,
    only_deleted: filterTab === 'deleted' ? true : undefined,
    include_deleted: filterTab === 'all' ? true : undefined,
    search: filterSearch || undefined,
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

  // Calculate totals
  const totalAmount = data.reduce(
    (acc, item) => acc + (Number(item.total_debit) || 0),
    0,
  );

  return (
    <div className='min-h-screen bg-white p-8 font-serif text-black print:p-0'>
      {/* Print Controls - Hidden when printing */}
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
              {t('journal_entries_report')}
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

      {/* Report Table */}
      <div className='w-full overflow-x-auto'>
        <table className='w-full border-collapse border border-black text-sm'>
          <thead>
            <tr className='bg-stone-100 print:bg-stone-200'>
              <th className='border border-black px-3 py-2 text-left font-bold'>
                {t('journal_code')}
              </th>
              <th className='border border-black px-3 py-2 text-center font-bold'>
                {t('date')}
              </th>
              <th className='border border-black px-3 py-2 text-left font-bold'>
                {t('description')}
              </th>
              <th className='border border-black px-3 py-2 text-right font-bold'>
                {t('total_debit')}
              </th>
              <th className='border border-black px-3 py-2 text-right font-bold'>
                {t('total_credit')}
              </th>
              <th className='border border-black px-3 py-2 text-center font-bold'>
                {t('status')}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((item, index) => (
              <tr
                key={item.id}
                className={`${index % 2 === 0 ? 'bg-white' : 'bg-stone-50'} print:bg-white`}
              >
                <td className='border border-black px-3 py-2 font-mono font-semibold'>
                  {item.transaction_number}
                </td>
                <td className='border border-black px-3 py-2 text-center'>
                  {item.trans_date
                    ? new Date(item.trans_date).toLocaleDateString('id-ID')
                    : '-'}
                </td>
                <td className='border border-black px-3 py-2 max-w-[200px] truncate'>
                  {item.description || '-'}
                </td>
                <td className='border border-black px-3 py-2 text-right font-mono'>
                  {formatNumberDisplay(item.total_debit || 0)}
                </td>
                <td className='border border-black px-3 py-2 text-right font-mono'>
                  {formatNumberDisplay(item.total_credit || 0)}
                </td>
                <td className='border border-black px-3 py-2 text-center'>
                  {item.status === 'POSTED'
                    ? t('posted')
                    : item.status === 'VOID'
                      ? t('void')
                      : t('draft')}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className='bg-stone-100 font-bold print:bg-stone-200'>
              <td
                colSpan={3}
                className='border border-black px-3 py-2 text-right'
              >
                {t('total')}
              </td>
              <td className='border border-black px-3 py-2 text-right font-mono'>
                {formatNumberDisplay(totalAmount)}
              </td>
              <td className='border border-black px-3 py-2 text-right font-mono'>
                {formatNumberDisplay(totalAmount)}
              </td>
              <td className='border border-black px-3 py-2'></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Report Footer */}
      <div className='mt-8 border-t border-black pt-2 text-center text-xs text-stone-500'>
        <p>
          {t('end_of_report')} - {t('total_records')}: {data.length}
        </p>
      </div>
    </div>
  );
};

export default function JournalPrintPage() {
  return (
    <Suspense
      fallback={
        <div className='flex h-screen items-center justify-center'>
          <div className='text-stone-500'>Loading...</div>
        </div>
      }
    >
      <PrintContent />
    </Suspense>
  );
}
