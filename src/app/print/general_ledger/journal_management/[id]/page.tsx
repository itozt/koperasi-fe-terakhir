'use client';

import { Printer } from 'lucide-react';
import { useParams } from 'next/navigation';
import React, { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetJournalVoucherById } from '@/hooks/general_ledger/new/journal';

import { Button } from '@/components/ui/button';

import useProfileStore from '@/store/profile/useProfileStore';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

const PrintContent = () => {
  const { t } = useTranslation();
  const params = useParams();
  const journalId = params.id as string;

  const { data: journal, isLoading } = useGetJournalVoucherById(
    journalId ? Number(journalId) : 0,
    {
      enabled: !!journalId,
    },
  );

  const profile = useProfileStore(state => state.profile);

  if (isLoading) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('loading_report_data')}</div>
      </div>
    );
  }

  if (!journal) {
    return (
      <div className='flex h-screen items-center justify-center'>
        <div className='text-stone-500'>{t('no_data_found')}</div>
      </div>
    );
  }

  // Calculate totals from journal details
  const totalDebit =
    journal.details?.reduce(
      (acc, item) => acc + (Number(item.debit_amount) || 0),
      0,
    ) || 0;

  const totalCredit =
    journal.details?.reduce(
      (acc, item) => acc + (Number(item.credit_amount) || 0),
      0,
    ) || 0;

  return (
    <div className='min-h-screen bg-white p-8 text-black print:p-0'>
      {/* Print Controls - Hidden when printing */}
      <div className='mb-6 flex justify-end print:hidden'>
        <Button
          onClick={() => window.print()}
          className='flex items-center gap-2'
        >
          <Printer className='h-4 w-4' />
          {t('print_report')}
        </Button>
      </div>

      {/* Company Header */}
      <div className='mb-6 flex items-start gap-4 border-2 border-dashed border-stone-300 p-4'>
        <div className='flex h-16 w-16 items-center justify-center rounded-full bg-stone-200 text-stone-600 font-bold text-xs'>
          LOGO
        </div>
        <div className='flex-1'>
          <div className='font-bold text-sm uppercase'>
            {profile?.company_name || 'PASANG LOGO PERUSAHAAN ANDA DISINI'}
          </div>
          <div className='mt-1 text-xs text-stone-600'>
            Jl. Pluit Karang Cantik Blok B4 No.39
          </div>
          <div className='text-xs text-stone-600'>
            Penjaringan, Jakarta Utara – 14450
          </div>
          <div className='text-xs text-stone-600'>
            Jakarta DKI Jakarta 14450
          </div>
          <div className='text-xs text-stone-600'>Indonesia</div>
        </div>
      </div>

      {/* Journal Title */}
      <div className='mb-4 border-b-2 border-black'>
        <h1 className='text-xl font-bold text-center mb-2'>Jurnal Umum</h1>
      </div>

      {/* Journal Header Information */}
      <div className='mb-4 grid grid-cols-2 gap-x-8 gap-y-1 text-sm'>
        <div className='flex'>
          <span className='w-32 font-semibold'>Nomor #</span>
          <span className='mr-2'>:</span>
          <span className='font-mono'>{journal.transaction_number || '-'}</span>
        </div>
        <div className='flex'>
          <span className='w-32 font-semibold'>Tanggal</span>
          <span className='mr-2'>:</span>
          <span>
            {journal.trans_date
              ? new Date(journal.trans_date).toLocaleDateString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : '-'}
          </span>
        </div>
        <div className='flex'>
          <span className='w-32 font-semibold'>Keterangan</span>
          <span className='mr-2'>:</span>
          <span>{journal.description || '-'}</span>
        </div>
      </div>

      {/* Journal Details Table */}
      <div className='w-full overflow-x-auto'>
        <table className='w-full border-collapse text-xs'>
          <thead>
            <tr className='bg-blue-900 text-white'>
              <th className='border border-stone-300 px-2 py-2 text-left font-bold'>
                Akun Perkiraan
              </th>
              <th className='border border-stone-300 px-2 py-2 text-left font-bold'>
                Nama Akun
              </th>
              <th className='border border-stone-300 px-2 py-2 text-right font-bold'>
                Debit
              </th>
              <th className='border border-stone-300 px-2 py-2 text-right font-bold'>
                Kredit
              </th>
            </tr>
          </thead>
          <tbody>
            {journal.details?.map((item, index) => (
              <tr key={index} className='hover:bg-stone-50'>
                <td className='border border-stone-300 px-2 py-1.5 font-mono text-xs'>
                  {item.account?.account_no || '-'}
                </td>
                <td className='border border-stone-300 px-2 py-1.5'>
                  {item.account?.name || '-'}
                </td>
                <td className='border border-stone-300 px-2 py-1.5 text-right font-mono'>
                  {Number(item.debit_amount) > 0
                    ? formatNumberDisplay(item.debit_amount || 0)
                    : ''}
                </td>
                <td className='border border-stone-300 px-2 py-1.5 text-right font-mono'>
                  {Number(item.credit_amount) > 0
                    ? formatNumberDisplay(item.credit_amount || 0)
                    : ''}
                </td>
              </tr>
            )) || []}
          </tbody>
          <tfoot>
            <tr className='bg-stone-100 font-bold'>
              <td
                colSpan={2}
                className='border border-stone-300 px-2 py-2 text-right'
              >
                Total
              </td>
              <td className='border border-stone-300 px-2 py-2 text-right font-mono'>
                {formatNumberDisplay(totalDebit)}
              </td>
              <td className='border border-stone-300 px-2 py-2 text-right font-mono'>
                {formatNumberDisplay(totalCredit)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Footer */}
      <div className='mt-8 border-t-2 border-dashed border-stone-300 pt-4'>
        <div className='text-right text-xs italic text-stone-500'>
          Halaman 1 dari 1
        </div>
      </div>
    </div>
  );
};

export default function JournalPrintDetailPage() {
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
