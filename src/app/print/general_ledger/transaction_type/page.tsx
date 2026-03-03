'use client';

import { Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { type TransactionType } from '@/hooks/general_ledger/new/transaction_type/types';
import { useGetAllTransactionTypes } from '@/hooks/general_ledger/new/transaction_type/useGetAllTransactionTypes';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

const PrintContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  // Note: filterMode tidak digunakan karena Transaction Type seed data
  // menggunakan is_active boolean, bukan soft delete pattern
  const _filterMode = searchParams.get('filter_mode') || 'active';

  // Note: Transaction Type data tidak support filter by deleted state,
  // karena is_deleted optional dan seedData menggunakan is_active

  const { data: response, isLoading } = useGetAllTransactionTypes({
    per_page: -1, // Fetch all records
  });

  const data: TransactionType[] = response?.data ?? [];
  const profile = useProfileStore(state => state.profile);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleString());
  }, []);

  if (isLoading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('loading_report_data')}</div>
      </div>
    );
  }

  return (
    <>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 15mm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          table {
            page-break-inside: auto;
            width: 100%;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          thead {
            display: table-header-group;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      <div className='min-h-screen bg-white p-8 font-sans text-black print:p-4'>
        {/* Print Controls - Hidden when printing */}
        <div className='mb-6 flex justify-end print:hidden'>
          <Button
            onClick={() => window.print()}
            className='flex items-center gap-2 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800'
          >
            <Printer className='h-4 w-4' />
            {t('print_report')}
          </Button>
        </div>

        {/* Report Header */}
        <div className='mb-6 border-b-2 border-stone-800 pb-4'>
          <div className='mb-2'>
            <h1 className='text-center text-xl font-bold uppercase tracking-wide text-stone-900'>
              {t('transaction_type_report')}
            </h1>
          </div>
          <div className='flex items-start justify-between text-xs'>
            <div>
              <p className='font-semibold text-stone-700'>User:</p>
              <p className='text-stone-600'>
                {profile?.email || 'System User'}
              </p>
            </div>
            <div className='text-right'>
              <p className='font-semibold text-stone-700'>
                {t('generated_on')}:
              </p>
              <p className='text-stone-600'>{currentDate}</p>
            </div>
          </div>
        </div>

        {/* Report Table */}
        <div className='w-full overflow-x-auto'>
          <table className='w-full border-collapse border border-stone-800 text-xs'>
            <thead>
              <tr className='bg-stone-200'>
                <th className='border border-stone-700 px-2 py-2 text-left font-bold text-stone-900'>
                  {t('name')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-center font-bold text-stone-900'>
                  {t('module_category')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-center font-bold text-stone-900'>
                  {t('status')}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((item, _index) => (
                <tr
                  key={item.id}
                  className='border-b border-stone-300 hover:bg-stone-50'
                >
                  <td className='border border-stone-300 px-2 py-1.5 font-semibold text-stone-900'>
                    {item.name}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-center text-stone-800'>
                    {item.module_category || '-'}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-center'>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                        item.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {item.is_active ? t('active') : t('inactive')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Report Footer */}
        <div className='mt-6 border-t border-stone-300 pt-3 text-center text-xs text-stone-600'>
          <p className='font-semibold'>
            {t('end_of_report')} • {t('total_records')}: {data.length}
          </p>
        </div>
      </div>
    </>
  );
};

export default function TransactionTypePrintPage() {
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
