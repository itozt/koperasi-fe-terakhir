'use client';
import { Download, FileDown, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  TrialBalanceAccount,
  TrialBalanceGroup,
} from '@/hooks/general_ledger/new/reports/types';
import { useGetTrialBalance } from '@/hooks/general_ledger/new/reports/useGetTrialBalance';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterTrialBalanceDetail, {
  FilterParams,
} from './_components/modal-filter-trial-balance';

interface TrialBalanceDetailProps {
  onDetailClick?: (accountCode: string) => void;
}

const TrialBalanceDetail: React.FC<TrialBalanceDetailProps> = ({
  onDetailClick,
}) => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);

  const [filters, setFilters] = useState<FilterParams>({
    asOfDate: new Date(),
    showZeroBalance: false,
    groupByAccountType: true,
  });

  // Use the hook for data fetching
  const {
    data: reportData,
    isLoading,
    refetch,
  } = useGetTrialBalance({
    as_of_date: filters.asOfDate
      ? filters.asOfDate.toISOString().split('T')[0]
      : '',
    include_zero_balance: filters.showZeroBalance,
  });

  const trialBalance = reportData?.data;

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const formatCurrency = (value: number | string | undefined): string => {
    if (value === undefined || value === null) return '0.00';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0.00';
    if (num === 0) return '0.00'; // Or '' if you prefer empty
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const handleAccountClick = (accountCode: string) => {
    if (onDetailClick) {
      onDetailClick(accountCode);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    // Basic CSV export implementation
    if (!trialBalance) return;

    const headers = [
      'Account Type',
      'Account Code',
      'Account Name',
      'Opening',
      'Mutation Debit',
      'Mutation Credit',
      'Ending Debit',
      'Ending Credit',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    trialBalance.account_groups.forEach((group: TrialBalanceGroup) => {
      group.accounts.forEach((acc: TrialBalanceAccount) => {
        const row = [
          `"${group.account_type_name}"`,
          `"${acc.account_no}"`,
          `"${acc.name.replace(/"/g, '""')}"`,
          acc.opening_balance || 0,
          acc.mutation_debit || 0,
          acc.mutation_credit || 0,
          acc.ending_debit || 0,
          acc.ending_credit || 0,
        ];
        rows.push(row.join(','));
      });
    });

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Trial_Balance_${filters.asOfDate?.toISOString().split('T')[0]}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterTrialBalanceDetail
        open={showModal}
        onOpenChange={setShowModal}
        onApplyFilter={handleFilterApply}
        defaultFilters={filters}
      />
    );
  }

  // Flatten logic if not grouped? The spec allows grouping toggle.
  // Although API returns grouped. We can flatten client side if needed.
  // For now, let's respect the API structure which is grouped.

  return (
    <div className='w-full bg-stone-100 dark:bg-stone-900 min-h-screen p-4 md:p-8 font-sans print:p-0 print:bg-white'>
      {/* Toolbar */}
      <div className='mb-6 flex items-center justify-between gap-3 flex-wrap print:hidden'>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setShowModal(true)}
            className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
          >
            <Filter className='h-4 w-4' />
            {t('change_filter') || 'Ubah Filter'}
          </Button>
        </div>

        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={handlePrint}
            className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
          >
            <Printer className='h-4 w-4' />
            {t('print') || 'Print'}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='outline'
                size='sm'
                className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
              >
                <Download className='h-4 w-4' />
                {t('export') || 'Export'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={handleExportExcel}>
                <FileDown className='mr-2 h-4 w-4' />
                {t('export_csv') || 'Export CSV'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant='outline'
            size='sm'
            onClick={() => refetch()}
            className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            {t('refresh') || 'Refresh'}
          </Button>
        </div>
      </div>

      <style type='text/css' media='print'>
        {`
          @page { size: landscape; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; }
          .print-break-inside-avoid { break-inside: avoid; }
        `}
      </style>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 min-h-[21cm] mx-auto w-full max-w-[29.7cm] print:w-full print:max-w-none print:border-none print:shadow-none print:m-0 print:p-0 print:min-h-0'>
        {/* Report Header */}
        <div className='text-center mb-6 border-b border-double border-stone-300 pb-4'>
          <h1 className='text-[#990000] text-3xl font-bold font-sans tracking-wide mb-2 uppercase'>
            {t('trial_balance') || 'Neraca Percobaan'}
          </h1>
          <div className='text-stone-800 text-sm'>
            {t('as_of') || 'Per Tanggal'}:{' '}
            <span className='font-bold'>
              {filters.asOfDate
                ? new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                  }).format(filters.asOfDate)
                : '-'}
            </span>
          </div>
        </div>

        {/* Trial Balance Table */}
        {!trialBalance ? (
          <div className='text-center py-12 text-stone-500'>
            {isLoading ? 'Loading...' : t('no_data') || 'Tidak ada data'}
          </div>
        ) : (
          <div className='w-full overflow-x-auto'>
            <table className='w-full border-collapse text-[11px] font-sans min-w-[800px]'>
              <thead>
                <tr className='bg-stone-50'>
                  <th className='text-left py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[15%]'>
                    {t('account_code') || 'No. Akun'}
                  </th>
                  <th className='text-left py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[25%]'>
                    {t('account_name') || 'Nama Akun'}
                  </th>
                  <th className='text-right py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[15%]'>
                    {t('opening_balance') || 'Saldo Awal'}
                  </th>
                  <th className='text-right py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[15%]'>
                    {t('mutation_debit') || 'Perubahan Debit'}
                  </th>
                  <th className='text-right py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[15%]'>
                    {t('mutation_credit') || 'Perubahan Kredit'}
                  </th>
                  <th className='text-right py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[15%]'>
                    {t('ending_debit') || 'Saldo Akhir Debit'}
                  </th>
                  <th className='text-right py-2 px-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] w-[15%]'>
                    {t('ending_credit') || 'Saldo Akhir Kredit'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {trialBalance.account_groups.map(group => (
                  <React.Fragment key={group.account_type}>
                    {/* Group Header */}
                    {filters.groupByAccountType && (
                      <tr className='bg-stone-100 print-break-inside-avoid'>
                        <td
                          colSpan={7}
                          className='py-2 px-2 font-bold text-stone-700 uppercase tracking-wider text-xs'
                        >
                          {group.account_type_name}
                        </td>
                      </tr>
                    )}

                    {/* Accounts */}
                    {group.accounts.map(acc => (
                      <tr
                        key={acc.id}
                        className='transition-colors hover:bg-stone-50 group border-b border-stone-100'
                      >
                        <td className='py-1 px-2 align-top font-medium text-stone-900'>
                          <button
                            onClick={() => handleAccountClick(acc.account_no)}
                            className='hover:text-primary hover:underline font-medium'
                          >
                            {acc.account_no}
                          </button>
                        </td>
                        <td className='py-1 px-2 align-top text-stone-600'>
                          {acc.name}
                        </td>
                        <td className='py-1 px-2 align-top text-right tabular-nums'>
                          {formatCurrency(acc.opening_balance)}
                        </td>
                        <td className='py-1 px-2 align-top text-right tabular-nums'>
                          {formatCurrency(acc.mutation_debit)}
                        </td>
                        <td className='py-1 px-2 align-top text-right tabular-nums'>
                          {formatCurrency(acc.mutation_credit)}
                        </td>
                        <td className='py-1 px-2 align-top text-right tabular-nums'>
                          {formatCurrency(acc.ending_debit)}
                        </td>
                        <td className='py-1 px-2 align-top text-right tabular-nums'>
                          {formatCurrency(acc.ending_credit)}
                        </td>
                      </tr>
                    ))}

                    {/* Group Subtotal */}
                    {filters.groupByAccountType && (
                      <tr className='bg-stone-50/50 font-semibold text-stone-800 border-t border-stone-300 print-break-inside-avoid'>
                        <td
                          colSpan={2}
                          className='py-1 px-2 text-right italic text-[10px]'
                        >
                          Total {group.account_type_name}
                        </td>
                        <td className='py-1 px-2 text-right tabular-nums'>
                          {/* Subtotal Opening is not in response, leave blank or calc? Backend doesn't send it. */}
                        </td>
                        <td className='py-1 px-2 text-right tabular-nums'>
                          {/* Subtotal Mutation not in response */}
                        </td>
                        <td className='py-1 px-2 text-right tabular-nums'>
                          {/* Subtotal Mutation not in response */}
                        </td>
                        <td className='py-1 px-2 text-right tabular-nums'>
                          {formatCurrency(group.subtotal_debit)}
                        </td>
                        <td className='py-1 px-2 text-right tabular-nums'>
                          {formatCurrency(group.subtotal_credit)}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}

                {/* Grand Total */}
                <tr className='border-t-4 border-double border-stone-400'>
                  <td
                    colSpan={5}
                    className='py-2 px-2 text-right font-bold text-base text-[#003366]'
                  >
                    GRAND TOTAL
                  </td>
                  <td className='py-2 px-2 text-right font-bold text-base text-[#003366] tabular-nums bg-stone-50'>
                    {formatCurrency(trialBalance.total_debit)}
                  </td>
                  <td className='py-2 px-2 text-right font-bold text-base text-[#003366] tabular-nums bg-stone-50'>
                    {formatCurrency(trialBalance.total_credit)}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Balance Validation */}
            <div className='mt-8 flex justify-center'>
              <div
                className={`px-6 py-3 rounded-lg border flex items-center gap-3 ${
                  trialBalance.is_balanced
                    ? 'bg-green-50 border-green-200 text-green-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                <div
                  className={`p-1 rounded-full ${trialBalance.is_balanced ? 'bg-green-200' : 'bg-red-200'}`}
                >
                  {trialBalance.is_balanced ? (
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M5 13l4 4L19 7'
                      />
                    </svg>
                  ) : (
                    <svg
                      className='w-4 h-4'
                      fill='none'
                      viewBox='0 0 24 24'
                      stroke='currentColor'
                    >
                      <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M6 18L18 6M6 6l12 12'
                      />
                    </svg>
                  )}
                </div>
                <div className='font-bold text-sm tracking-wide'>
                  {trialBalance.is_balanced
                    ? t('balanced') || 'SEIMBANG'
                    : `${t('not_balanced') || 'TIDAK SEIMBANG'} (Diff: ${formatCurrency(trialBalance.difference || 0)})`}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Report Footer */}
        <div className='mt-12 pt-1 border-t border-stone-800 text-center relative print:mt-auto'>
          <div className='text-[10px] text-stone-600'>Generated by System</div>
          <div className='absolute bottom-0 right-0 text-[10px] text-stone-500 italic'>
            {new Intl.DateTimeFormat('id-ID', {
              dateStyle: 'full',
              timeStyle: 'medium',
            }).format(new Date())}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrialBalanceDetail;
