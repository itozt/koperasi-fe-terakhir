'use client';

import { Download, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetGeneralLedgerSummary } from '@/hooks/general_ledger/new/reports/useGetGeneralLedgerSummary';

import ModalFilterGeneralLedgerSummary from '@/components/apps/accounting_report/general_ledger_summary/_components/modal-filter-general-ledger-summary';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  accountId?: number | null;
  includeZeroBalance?: boolean;
  includeChildAccounts?: boolean;
}

interface GeneralLedgerSummaryProps {
  onDetailClick?: (accountCode: string) => void;
}

const GeneralLedgerSummary: React.FC<GeneralLedgerSummaryProps> = ({
  onDetailClick: _onDetailClick,
}) => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);

  // Default filter setup
  const defaultStartDate = new Date();
  defaultStartDate.setDate(1); // First day of current month

  const [filters, setFilters] = useState<FilterParams>({
    startDate: defaultStartDate,
    endDate: new Date(),
    includeZeroBalance: false,
    includeChildAccounts: true, // Default to true based on Modal
    accountId: null,
  });

  // Use the hook for data fetching
  const {
    data: response,
    isLoading,
    refetch,
  } = useGetGeneralLedgerSummary({
    start_date: filters.startDate
      ? filters.startDate.toISOString().split('T')[0]
      : '',
    end_date: filters.endDate
      ? filters.endDate.toISOString().split('T')[0]
      : '',
    account_id: filters.accountId,
    include_zero_balance: filters.includeZeroBalance,
    include_child_accounts: filters.includeChildAccounts,
    per_page: 'all', // Get all for summary report usually
  });

  const reportData = response?.data;
  const accounts = reportData?.accounts || [];
  const grandTotal = reportData?.grand_total;

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const formatCurrency = (value: number | string): string => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
    }).format(numValue || 0);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const headers = [
      'Kode',
      'Nama Akun',
      'Saldo Awal',
      'Perubahan Debit',
      'Perubahan Kredit',
      'Perubahan Netto',
      'Saldo Akhir',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    accounts.forEach(account => {
      // Add indentation to name for CSV readability (optional)
      const indent = '  '.repeat(account.level);
      const row = [
        `"${account.account_no}"`,
        `"${indent}${account.account_name.replace(/"/g, '""')}"`,
        account.opening_balance,
        account.period_debit,
        account.period_credit,
        account.net_change,
        account.closing_balance,
      ];
      rows.push(row.join(','));
    });

    // Add grand total
    if (grandTotal) {
      rows.push('');
      rows.push(
        [
          'TOTAL',
          '',
          '', // Opening Balance Total - Meaningless to sum mixed accounts
          grandTotal.mutation_debit,
          grandTotal.mutation_credit,
          '', // Net Change Total
          '', // Closing Balance Total
        ].join(','),
      );
    }

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `GL_Summary_${filters.startDate?.toISOString().split('T')[0]}_${filters.endDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterGeneralLedgerSummary
        open={showModal}
        onOpenChange={setShowModal}
        onApplyFilter={handleFilterApply}
        defaultFilters={filters}
      />
    );
  }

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
            {t('print') || 'Cetak'}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='outline'
                size='sm'
                className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
              >
                <Download className='h-4 w-4' />
                {t('export') || 'Ekspor'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={handleExportExcel}>
                {t('export_excel') || 'Excel'}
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
        `}
      </style>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 min-h-[21cm] mx-auto w-[29.7cm] print:w-full print:border-none print:shadow-none print:m-0 print:p-0 print:min-h-0'>
        {/* Report Header */}
        <div className='text-center mb-8'>
          <h1 className='text-[#990000] text-3xl font-bold uppercase tracking-wide mb-2'>
            {t('general_ledger_summary') || 'Ringkasan Buku Besar'}
          </h1>
          <div className='text-stone-800 text-sm'>
            Dari{' '}
            <span className='font-bold'>
              {filters.startDate
                ? filters.startDate.toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-'}
            </span>{' '}
            s/d{' '}
            <span className='font-bold'>
              {filters.endDate
                ? filters.endDate.toLocaleDateString('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })
                : '-'}
            </span>
          </div>
        </div>

        {/* Table Container */}
        <div className='w-full'>
          <table className='w-full text-xs font-sans'>
            <thead>
              <tr>
                <th className='text-left py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase w-[12%]'>
                  {t('code') || 'Kode'}
                </th>
                <th className='text-left py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase flex-1 pl-4'>
                  {t('name') || 'Nama'}
                </th>
                <th className='text-right py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase w-[13%]'>
                  {t('opening_balance') || 'Saldo Awal'}
                </th>
                <th className='text-right py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase w-[13%]'>
                  {t('debit_mutation') || 'Perubahan Debit'}
                </th>
                <th className='text-right py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase w-[13%]'>
                  {t('credit_mutation') || 'Perubahan Kredit'}
                </th>
                <th className='text-right py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase w-[13%]'>
                  {t('net_change') || 'Perubahan Netto'}
                </th>
                <th className='text-right py-2 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase w-[13%]'>
                  {t('closing_balance') || 'Saldo Akhir'}
                </th>
              </tr>
            </thead>
            <tbody className='text-stone-900'>
              {accounts.length > 0 ? (
                <>
                  {accounts.map(account => (
                    <tr
                      key={account.account_id}
                      className={`${
                        account.is_header ? 'font-bold bg-stone-50/50' : ''
                      } hover:bg-stone-50 transition-colors border-b border-stone-100 last:border-0`}
                    >
                      <td className='py-1.5 align-top text-[11px]'>
                        <div
                          style={{
                            paddingLeft: `${(account.level ?? 0) * 20 + 4}px`,
                          }}
                        >
                          {account.account_no}
                        </div>
                      </td>
                      <td className='py-1.5 align-top text-[11px] break-words'>
                        {/* Name usually doesn't need indentation if code is indented, but can indent name too for tree look */}
                        <div style={{ paddingLeft: '1rem' }}>
                          {account.account_name}
                        </div>
                      </td>
                      <td className='py-1.5 text-right text-[11px] align-top'>
                        {formatCurrency(account.opening_balance)}
                      </td>
                      <td className='py-1.5 text-right text-[11px] align-top'>
                        {formatCurrency(account.period_debit)}
                      </td>
                      <td className='py-1.5 text-right text-[11px] align-top'>
                        {formatCurrency(account.period_credit)}
                      </td>
                      <td className='py-1.5 text-right text-[11px] align-top'>
                        {formatCurrency(account.net_change)}
                      </td>
                      <td className='py-1.5 text-right text-[11px] align-top'>
                        {formatCurrency(account.closing_balance)}
                      </td>
                    </tr>
                  ))}

                  {/* Grand Total */}
                  {grandTotal && (
                    <tr className='font-bold border-t-2 border-[#003366] bg-[#f0f4f8]'>
                      <td
                        colSpan={2}
                        className='py-2 text-[#003366] uppercase tracking-wider pl-4'
                      >
                        {t('total') || 'Total'}
                      </td>
                      <td className='py-2 text-right text-[12px] text-[#003366]'>
                        {/* Summary Total for Opening depends on view (sum of roots) */}
                        {/* Currently API might not return opening total if not sensible, check backend */}
                        {/* Use dash if zero/null */}-
                      </td>
                      <td className='py-2 text-right text-[12px] text-[#003366]'>
                        {formatCurrency(grandTotal.mutation_debit)}
                      </td>
                      <td className='py-2 text-right text-[12px] text-[#003366]'>
                        {formatCurrency(grandTotal.mutation_credit)}
                      </td>
                      <td className='py-2 text-right text-[12px] text-[#003366]'>
                        {/* Net change total */}-
                      </td>
                      <td className='py-2 text-right text-[12px] text-[#003366]'>
                        {/* Closing balance total? */}-
                      </td>
                    </tr>
                  )}
                </>
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className='py-20 text-center text-stone-500 italic'
                  >
                    {isLoading
                      ? t('loading') + '...'
                      : t('no_data_found') || 'Data tidak ditemukan'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Report Footer Area */}
        <div className='mt-16 pt-4 border-t-2 border-stone-800'>
          <div className='flex justify-between items-center text-xs text-stone-600'>
            <div>ACCURATE Accounting System Report</div>
            <div className='text-center'>
              Tercetak pada{' '}
              {new Date().toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
            <div>Halaman 1 dari 1</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralLedgerSummary;
