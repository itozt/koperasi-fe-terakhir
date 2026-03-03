'use client';

import { Download, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetGeneralLedgerDetail } from '@/hooks/general_ledger/new/reports/useGetGeneralLedgerDetail';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterGeneralLedgerDetail from './_components/modal-filter-general-ledger-detail';

interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  accountId?: number | null;
  includeZeroBalance?: boolean;
}

interface GeneralLedgerDetailProps {
  onDetailClick?: (transactionNo: string) => void;
}

const GeneralLedgerDetail: React.FC<GeneralLedgerDetailProps> = ({
  onDetailClick,
}) => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);

  // Default filter setup
  const defaultStartDate = new Date();
  defaultStartDate.setDate(1); // First day of current month

  const [filters, setFilters] = useState<FilterParams>({
    startDate: defaultStartDate,
    endDate: new Date(),
    accountId: null,
    includeZeroBalance: false,
  });

  // Use the hook for data fetching
  const {
    data: response,
    isLoading,
    refetch,
  } = useGetGeneralLedgerDetail({
    start_date: filters.startDate
      ? filters.startDate.toISOString().split('T')[0]
      : '',
    end_date: filters.endDate
      ? filters.endDate.toISOString().split('T')[0]
      : '',
    account_id: filters.accountId,
    include_zero_balance: filters.includeZeroBalance,
  });

  const reportResponse = response?.data;
  const reportDataList = reportResponse?.data || [];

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

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!reportDataList || reportDataList.length === 0) return;

    const rows: string[] = [];

    // Header
    const headers = [
      'Kode Akun',
      'Nama Akun',
      'Tanggal',
      'No. Transaksi',
      'Keterangan',
      'Debit',
      'Kredit',
      'Saldo',
    ];
    rows.push(headers.join(','));

    reportDataList.forEach(reportData => {
      // Account Header Row
      rows.push(
        `"${reportData.account.account_no} - ${reportData.account.name}",,,,,,,`,
      );

      // Opening Balance
      rows.push(`,,Saldo Awal,,,,"${reportData.opening_balance.amount}"`);

      // Transactions
      reportData.transactions.forEach(item => {
        rows.push(
          `"${reportData.account.account_no}","${reportData.account.name}","${item.date.split('T')[0]}","${item.transaction_number}","${item.description.replace(/"/g, '""')}","${item.debit}","${item.credit}","${item.running_balance}"`,
        );
      });

      // Closing Balance
      rows.push(`,,Saldo Akhir,,,,"${reportData.summary.closing_balance}"`);
      rows.push(''); // Empty line between accounts
    });

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `GL_Detail_${filters.startDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterGeneralLedgerDetail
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
                disabled={!reportDataList || reportDataList.length === 0}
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
          @page { size: portrait; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; }
          .page-break { page-break-before: always; }
        `}
      </style>

      {/* Report Content */}
      <div className='bg-white dark:bg-stone-800 rounded-lg shadow-sm border border-stone-200 dark:border-stone-700 min-h-[500px] print:border-none print:shadow-none bg-grid-pattern'>
        {/* Report Header (Title) */}
        <div className='p-8 pb-6 border-b border-stone-100 dark:border-stone-700/50 text-center print:text-left'>
          <h1 className='text-3xl font-extrabold text-stone-900 dark:text-stone-50 mb-2 tracking-tight'>
            {reportResponse?.report_info?.report_name}
          </h1>
          <p className='text-stone-600 dark:text-stone-400 font-semibold text-lg'>
            {t('period')}:{' '}
            <span className='text-stone-900 dark:text-stone-200'>
              {reportResponse?.report_info?.period}
            </span>
          </p>
        </div>

        {reportDataList.length === 0 ? (
          <div className='p-12 text-center text-muted-foreground'>
            {isLoading ? 'Loading...' : t('no_data') || 'Tidak ada data'}
          </div>
        ) : (
          <div className='p-8 space-y-8'>
            {reportDataList.map((accountReport, index) => (
              <div
                key={accountReport.account.id}
                className={`space-y-4 ${index > 0 ? 'page-break pt-8 border-t border-dashed border-stone-300' : ''}`}
              >
                {/* Account Header */}
                <div className='flex justify-between items-end pb-3 border-b-2 border-primary/20 mb-4'>
                  <div>
                    <div className='text-sm text-stone-500 font-bold uppercase tracking-wider mb-1'>
                      {t('account') || 'Akun'}
                    </div>
                    <h3 className='text-xl font-bold text-primary dark:text-primary-foreground flex items-center gap-2'>
                      <span className='font-mono text-stone-800 dark:text-white px-2 py-0.5 rounded text-lg'>
                        {accountReport.account.account_no}
                      </span>
                      <span className='text-stone-800 dark:text-white'>
                        {accountReport.account.name}
                      </span>
                    </h3>
                  </div>
                  <div className='text-right'>
                    <div className='text-xs text-stone-500 font-bold uppercase tracking-wider mb-0.5'>
                      {t('currency') || 'Mata Uang'}
                    </div>
                    <div className='text-lg font-bold text-stone-900 dark:text-white'>
                      {accountReport.account.currency}
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className='border rounded-md overflow-hidden'>
                  <table className='w-full text-sm text-left'>
                    <thead className='bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-300 font-bold border-b-2 border-stone-300 dark:border-stone-600'>
                      <tr>
                        <th className='py-3 px-4 w-[120px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('date') || 'Tanggal'}
                        </th>
                        <th className='py-3 px-4 w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('transaction_no') || 'No. Transaksi'}
                        </th>
                        <th className='py-3 px-4 text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('description') || 'Keterangan'}
                        </th>
                        <th className='py-3 px-4 text-right w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          Debit
                        </th>
                        <th className='py-3 px-4 text-right w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          Kredit
                        </th>
                        <th className='py-3 px-4 text-right w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          Saldo
                        </th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-stone-100 dark:divide-stone-700/50'>
                      {/* Opening Balance */}
                      <tr className='font-bold text-stone-800 dark:text-stone-200 border-b border-stone-200'>
                        <td colSpan={2}></td>
                        <td className='py-3 px-4 italic text-stone-700 dark:text-stone-300'>
                          {accountReport.opening_balance.description}
                        </td>
                        <td className='py-3 px-4 text-right text-stone-400'>
                          -
                        </td>
                        <td className='py-3 px-4 text-right text-stone-400'>
                          -
                        </td>
                        <td className='py-3 px-4 text-right text-stone-900 dark:text-white font-bold tracking-tight'>
                          {formatCurrency(accountReport.opening_balance.amount)}
                        </td>
                      </tr>

                      {/* Transactions */}
                      {accountReport.transactions.map((item, index) => (
                        <tr
                          key={index}
                          className='hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors cursor-pointer group border-b border-stone-100 dark:border-stone-800'
                          onClick={() => {
                            if (
                              item.source_module === 'MANUAL' &&
                              item.source_id &&
                              item.journal_voucher_id
                            ) {
                              if (onDetailClick)
                                onDetailClick(item.transaction_number);
                            } else {
                              if (onDetailClick)
                                onDetailClick(item.transaction_number);
                            }
                          }}
                        >
                          <td className='py-3 px-4 align-top tabular-nums text-stone-600 dark:text-stone-400 font-medium'>
                            {formatDate(item.date)}
                          </td>
                          <td className='py-3 px-4 align-top font-bold text-stone-900 dark:text-stone-100 group-hover:text-primary transition-colors'>
                            {item.transaction_number}
                          </td>
                          <td className='py-3 px-4 align-top text-stone-800 dark:text-stone-200'>
                            <div className='font-medium'>
                              {item.description}
                            </div>
                            {item.source_module !== 'MANUAL' && (
                              <span className='mt-1 inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 ring-1 ring-inset ring-blue-700/10 uppercase tracking-wide'>
                                {item.source_module}
                              </span>
                            )}
                          </td>
                          <td className='py-3 px-4 align-top text-right tabular-nums text-stone-700 dark:text-stone-300 font-medium'>
                            {Number(item.debit) !== 0 ? (
                              formatCurrency(item.debit)
                            ) : (
                              <span className='text-stone-300 dark:text-stone-600'>
                                -
                              </span>
                            )}
                          </td>
                          <td className='py-3 px-4 align-top text-right tabular-nums text-stone-700 dark:text-stone-300 font-medium'>
                            {Number(item.credit) !== 0 ? (
                              formatCurrency(item.credit)
                            ) : (
                              <span className='text-stone-300 dark:text-stone-600'>
                                -
                              </span>
                            )}
                          </td>
                          <td className='py-3 px-4 align-top text-right font-bold tabular-nums text-stone-900 dark:text-stone-100'>
                            {formatCurrency(item.running_balance)}
                          </td>
                        </tr>
                      ))}

                      {/* Summary Footer */}
                      <tr className='font-bold border-t-2 border-primary/20'>
                        <td
                          colSpan={3}
                          className='py-4 px-4 text-right uppercase text-xs tracking-wider text-stone-500 font-extrabold'
                        >
                          {t('total_mutation') || 'Total Mutasi'}
                        </td>
                        <td className='py-4 px-4 text-right text-stone-700 dark:text-stone-300 text-lg tabular-nums tracking-tight'>
                          {formatCurrency(
                            accountReport.summary.total_debit_mutation,
                          )}
                        </td>
                        <td className='py-4 px-4 text-right text-stone-700 dark:text-stone-300 text-lg tabular-nums tracking-tight'>
                          {formatCurrency(
                            accountReport.summary.total_credit_mutation,
                          )}
                        </td>
                        <td className='py-4 px-4 text-right text-stone-900 dark:text-stone-100 text-lg tabular-nums tracking-tight'>
                          {formatCurrency(
                            accountReport.summary.closing_balance,
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GeneralLedgerDetail;
