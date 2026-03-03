'use client';

import { Download, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  AccountJournalDetailData,
  AccountJournalDetailTransaction,
} from '@/hooks/general_ledger/new/reports/types';
import { useGetAccountJournalDetail } from '@/hooks/general_ledger/new/reports/useGetAccountJournalDetail';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterAccountJournalDetail, {
  FilterParams,
} from './_components/modal-filter-account-journal-detail';

const AccountJournalDetail: React.FC = () => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);

  // Default filter setup - this month
  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

  const [filters, setFilters] = useState<FilterParams>({
    startDate: firstDay,
    endDate: today,
    accountIds: [],
    includeZeroBalance: false,
  });

  // Use the hook for data fetching
  const {
    data: response,
    isLoading,
    refetch,
  } = useGetAccountJournalDetail({
    start_date: filters.startDate
      ? filters.startDate.toISOString().split('T')[0]
      : '',
    end_date: filters.endDate
      ? filters.endDate.toISOString().split('T')[0]
      : '',
    account_ids:
      filters.accountIds.length > 0
        ? filters.accountIds.map(Number)
        : undefined,
    include_zero_balance: filters.includeZeroBalance,
  });

  const reportData: AccountJournalDetailData[] = response?.data?.data || [];
  const reportInfo = response?.data?.report_info;

  const handleApplyFilter = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const handleExportExcel = () => {
    if (!reportData || reportData.length === 0) return;

    // Flatten data for export
    const rows: string[] = [];

    // Headers
    rows.push(
      [
        'Date',
        'Doc No',
        'Account Code',
        'Account Name',
        'Description',
        'Contra Account',
        'Debit',
        'Credit',
        'Balance',
        'Source',
      ].join(','),
    );

    reportData.forEach((group: AccountJournalDetailData) => {
      const accCode = group.account_header.code;
      const accName = group.account_header.name;

      // Add Opening Balance Row
      rows.push(
        [
          '', // Date
          '', // Doc No
          accCode,
          `"${accName.replace(/"/g, '""')}"`,
          '"Opening Balance"',
          '', // Contra
          '', // Debit
          '', // Credit
          group.opening_balance.toString(),
          '',
        ].join(','),
      );

      group.transactions.forEach((tx: AccountJournalDetailTransaction) => {
        rows.push(
          [
            tx.date,
            tx.doc_no,
            accCode,
            `"${accName.replace(/"/g, '""')}"`,
            `"${tx.description.replace(/"/g, '""')}"`,
            `"${tx.contra_account.replace(/"/g, '""')}"`,
            tx.debit.toString(),
            tx.credit.toString(),
            tx.running_balance.toString(),
            tx.source_module,
          ].join(','),
        );
      });
    });

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `AccountJournalDetail_${filters.startDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (value: number | string): string => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
    }).format(numValue || 0);
  };

  const formatDate = (dateStr: string): string => {
    // Assuming dateStr is YYYY-MM-DD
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

  if (showModal) {
    return (
      <ModalFilterAccountJournalDetail
        open={showModal}
        onOpenChange={setShowModal}
        onApplyFilter={handleApplyFilter}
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
                disabled={!reportData || reportData.length === 0}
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
          .page-break { page-break-before: always; }
        `}
      </style>

      {/* Report Content */}
      <div className='bg-white dark:bg-stone-800 rounded-lg shadow-sm border border-stone-200 dark:border-stone-700 min-h-[500px] print:border-none print:shadow-none bg-grid-pattern'>
        {/* Report Header */}
        <div className='p-8 pb-6 border-b border-stone-100 dark:border-stone-700/50 text-center print:text-left'>
          <h1 className='text-3xl font-extrabold text-stone-900 dark:text-stone-50 mb-2 tracking-tight'>
            {reportInfo?.title ||
              t('account_journal_detail') ||
              'Rincian Jurnal Akun'}
          </h1>
          <p className='text-stone-600 dark:text-stone-400 font-semibold text-lg'>
            {t('period')}:{' '}
            <span className='text-stone-900 dark:text-stone-200'>
              {filters.startDate
                ? formatDate(filters.startDate.toISOString())
                : '-'}{' '}
              -{' '}
              {filters.endDate
                ? formatDate(filters.endDate.toISOString())
                : '-'}
            </span>
          </p>
          <div className='text-xs text-stone-400 mt-2 font-mono'>
            {t('generated_at')}: {reportInfo?.generated_at}
          </div>
        </div>

        {reportData.length === 0 ? (
          <div className='p-12 text-center text-muted-foreground'>
            {isLoading ? 'Loading...' : t('no_data') || 'Tidak ada data'}
          </div>
        ) : (
          <div className='p-8 space-y-8'>
            {reportData.map((group: AccountJournalDetailData, index) => (
              <div
                key={group.account_header.id}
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
                        {group.account_header.code}
                      </span>
                      <span className='text-stone-800 dark:text-white'>
                        {group.account_header.name}
                      </span>
                    </h3>
                  </div>
                  <div className='text-right'>
                    <div className='text-xs text-stone-500 font-bold uppercase tracking-wider mb-0.5'>
                      {t('currency') || 'Mata Uang'}
                    </div>
                    <div className='text-lg font-bold text-stone-900 dark:text-white'>
                      {reportInfo?.currency || 'IDR'}
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className='border rounded-md overflow-hidden'>
                  <table className='w-full text-sm text-left'>
                    <thead className='bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-300 font-bold border-b-2 border-stone-300 dark:border-stone-600'>
                      <tr>
                        <th className='py-3 px-4 w-[100px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('date') || 'Tanggal'}
                        </th>
                        <th className='py-3 px-4 w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('doc_no') || 'No. Dokumen'}
                        </th>
                        <th className='py-3 px-4 text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('description') || 'Keterangan'}
                        </th>
                        <th className='py-3 px-4 w-[350px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('contra_account') || 'Lawan Akun'}
                        </th>
                        <th className='py-3 px-4 text-right w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('debit') || 'Debit'}
                        </th>
                        <th className='py-3 px-4 text-right w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('credit') || 'Kredit'}
                        </th>
                        <th className='py-3 px-4 text-right w-[140px] text-stone-800 dark:text-white uppercase text-xs tracking-wider'>
                          {t('balance') || 'Saldo'}
                        </th>
                      </tr>
                    </thead>
                    <tbody className='divide-y divide-stone-100 dark:divide-stone-700/50'>
                      {/* Opening Balance Row */}
                      <tr className='bg-stone-50/50 dark:bg-stone-900/30 font-medium'>
                        <td colSpan={2}></td>
                        <td className='py-3 px-4 italic text-stone-600 dark:text-stone-400'>
                          {t('opening_balance') || 'Saldo Awal'}
                        </td>
                        <td colSpan={3}></td>
                        <td className='py-3 px-4 text-right tabular-nums text-stone-900 dark:text-white font-bold'>
                          {formatCurrency(group.opening_balance)}
                        </td>
                      </tr>

                      {/* Transactions */}
                      {group.transactions.map(
                        (tx: AccountJournalDetailTransaction, idx: number) => (
                          <tr
                            key={`${group.account_header.id}-${idx}`}
                            className='hover:bg-blue-50/50 dark:hover:bg-blue-900/20 transition-colors'
                          >
                            <td className='py-3 px-4 align-top tabular-nums text-stone-600 dark:text-stone-400 font-medium'>
                              {formatDate(tx.date)}
                            </td>
                            <td className='py-3 px-4 align-top text-stone-600 dark:text-stone-400 text-xs font-medium font-mono'>
                              {tx.doc_no}
                            </td>
                            <td
                              className='py-3 px-4 align-top text-stone-800 dark:text-stone-200'
                              title={tx.description}
                            >
                              <div className='font-medium max-w-[300px] truncate'>
                                {tx.description}
                              </div>
                              {tx.source_module && (
                                <span className='mt-1 inline-flex items-center rounded-md bg-stone-100 px-1.5 py-0.5 text-[10px] text-stone-600 border border-stone-200'>
                                  {tx.source_module}
                                </span>
                              )}
                            </td>
                            <td
                              className='py-3 px-4 align-top text-xs text-stone-500 max-w-[350px] truncate'
                              title={tx.contra_account}
                            >
                              {tx.contra_account}
                            </td>
                            <td className='py-3 px-4 align-top text-right font-medium text-stone-700 dark:text-stone-300 tabular-nums'>
                              {Number(tx.debit) !== 0
                                ? formatCurrency(tx.debit)
                                : '-'}
                            </td>
                            <td className='py-3 px-4 align-top text-right font-medium text-stone-700 dark:text-stone-300 tabular-nums'>
                              {Number(tx.credit) !== 0
                                ? formatCurrency(tx.credit)
                                : '-'}
                            </td>
                            <td className='py-3 px-4 align-top text-right font-bold text-stone-900 dark:text-stone-100 tabular-nums'>
                              {formatCurrency(tx.running_balance)}
                            </td>
                          </tr>
                        ),
                      )}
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

export default AccountJournalDetail;
