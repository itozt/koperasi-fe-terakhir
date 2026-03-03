'use client';

import { Printer } from 'lucide-react';
import React, { Suspense, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllAccountTypes } from '@/hooks/general_ledger/new/account_type/useGetAllAccountTypes';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

const PrintContent = () => {
  const { t, i18n } = useTranslation();
  // const searchParams = useSearchParams();
  /* const filterMode = searchParams.get('filter_mode') || 'active';
  const includeDeleted = filterMode === 'all' || filterMode === 'deleted';
  const onlyDeleted = filterMode === 'deleted'; */

  const { data: response, isLoading } = useGetAllAccountTypes({
    per_page: -1, // Fetch all records
  });

  const data = response?.data ?? [];
  const profile = useProfileStore(state => state.profile);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setCurrentDate(new Date().toLocaleString(i18n.language));
  }, [i18n.language]);

  if (isLoading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('loading_report_data')}</div>
      </div>
    );
  }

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
              {t('account_type_report')}
            </h1>
            <p className='mt-1 text-sm text-stone-600'>
              {profile?.email || t('system_user')}
            </p>
          </div>
          <div className='text-right'>
            <p className='text-sm font-semibold'>{t('generated_on')}</p>
            <p className='text-sm'>{currentDate}</p>
          </div>
        </div>
      </div>

      {/* Report Table */}
      <div className='w-full'>
        <table className='w-full border-collapse border border-black text-sm'>
          <thead>
            <tr className='bg-stone-100 print:bg-stone-200'>
              <th className='border border-black px-3 py-2 text-left font-bold'>
                {t('code')}
              </th>
              <th className='border border-black px-3 py-2 text-left font-bold'>
                {t('name')}
              </th>
              <th className='border border-black px-3 py-2 text-center font-bold'>
                {t('normal_balance')}
              </th>
              <th className='border border-black px-3 py-2 text-center font-bold'>
                {t('system_status')}
              </th>
              <th className='border border-black px-3 py-2 text-center font-bold'>
                {t('status')}
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((item: (typeof data)[number], index: number) => (
              <tr
                key={item.id}
                className={`${index % 2 === 0 ? 'bg-white' : 'bg-stone-50'} print:bg-white`}
              >
                <td className='border border-black px-3 py-2 font-mono'>
                  {item.id}
                </td>
                <td className='border border-black px-3 py-2'>
                  {item.name_id}
                </td>
                <td className='border border-black px-3 py-2 text-center'>
                  {t(item.normal_balance?.toLowerCase())}
                </td>
                <td className='border border-black px-3 py-2 text-center'>
                  {t('user_defined')}
                </td>
                <td className='border border-black px-3 py-2 text-center'>
                  {item.is_deleted ? t('deleted') : t('active')}
                </td>
              </tr>
            ))}
          </tbody>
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

export default function AccountTypePrintPage() {
  const { t } = useTranslation();

  return (
    <Suspense
      fallback={
        <div className='flex h-screen items-center justify-center'>
          <div className='text-stone-500'>{t('loading')}</div>
        </div>
      }
    >
      <PrintContent />
    </Suspense>
  );
}
