'use client';

import { Printer } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllGLAccounts } from '@/hooks/general_ledger/new/gl_account';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

const PrintContent = () => {
  const { t } = useTranslation();
  const searchParams = useSearchParams();
  const filterMode = searchParams.get('filter_mode') || 'active';

  const { data: response, isLoading } = useGetAllGLAccounts({
    per_page: 'all',
    ...(filterMode === 'active' && { only_active: true }),
    ...(filterMode === 'non_active' && { only_suspended: true }),
    ...(filterMode === 'deleted' && { only_deleted: true }),
    ...(filterMode === 'all' && { include_deleted: true }),
  });

  const data = response?.data ?? [];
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
            size: A4 landscape;
            margin: 8mm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          table {
            page-break-inside: auto;
            width: 100%;
            font-size: 8px;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          thead {
            display: table-header-group;
          }
          th,
          td {
            padding: 3px 5px !important;
            font-size: 8px;
          }
          h1 {
            font-size: 16px !important;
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
              {t('coa_report')}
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
                  {t('account_number')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-left font-bold text-stone-900'>
                  {t('name')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-center font-bold text-stone-900'>
                  {t('account_type')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-center font-bold text-stone-900'>
                  {t('is_header')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-right font-bold text-stone-900'>
                  {t('opening_balance')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-center font-bold text-stone-900'>
                  {t('currency')}
                </th>
                <th className='border border-stone-700 px-2 py-2 text-left font-bold text-stone-900'>
                  {t('description')}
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
                  <td className='border border-stone-300 px-2 py-1.5 font-mono font-semibold text-stone-900'>
                    {item.account_no}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-stone-800'>
                    {item.name}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-center text-stone-800'>
                    {item.account_type?.name_id || item.account_type_id || '-'}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-center'>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                        item.is_header
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {item.is_header ? t('yes') : t('no')}
                    </span>
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-right font-mono text-stone-800'>
                    {item.opening_balance
                      ? Number(item.opening_balance).toLocaleString('id-ID', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })
                      : '0.00'}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-center font-mono text-xs text-stone-800'>
                    {item.currency?.code || item.currency_id || '-'}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-stone-700'>
                    {item.description || '-'}
                  </td>
                  <td className='border border-stone-300 px-2 py-1.5 text-center'>
                    <span
                      className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${
                        item.is_deleted
                          ? 'bg-red-100 text-red-800'
                          : item.is_suspended
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {item.is_deleted
                        ? t('deleted')
                        : item.is_suspended
                          ? t('suspended')
                          : t('active')}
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

export default function CoaPrintPage() {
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
