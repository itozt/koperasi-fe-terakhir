'use client';

import {
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  RefreshCw,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetJournalTransactions } from '@/hooks/general_ledger/new/reports/useGetJournalTransactions';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterAllJournal, {
  FilterParams,
} from './_components/modal-filter-all-journal';

interface AllJournalTransactionsProps {
  onDetailClick?: (transactionNo: string) => void;
}

const AllJournalTransactions: React.FC<AllJournalTransactionsProps> = ({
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
    accountIds: [],
    transactionTypes: [],
    refNo: '',
    description: '',
    minAmount: '',
    maxAmount: '',
    status: 'all',
  });

  const [page, setPage] = useState(1);
  const perPage = 20;

  // Use the hook for data fetching
  const {
    data: reportData,
    isLoading,
    refetch,
  } = useGetJournalTransactions({
    start_date: filters.startDate
      ? filters.startDate.toISOString().split('T')[0]
      : '',
    end_date: filters.endDate
      ? filters.endDate.toISOString().split('T')[0]
      : '',
    account_ids: filters.accountIds.map(id => Number(id)),
    transaction_types: filters.transactionTypes,
    reference: filters.refNo,
    description: filters.description,
    min_amount: filters.minAmount,
    max_amount: filters.maxAmount,
    status: filters.status,
    page,
    per_page: perPage,
  });

  const filteredTransactions = reportData?.data?.transactions || [];
  const grandTotals = reportData?.data?.grand_totals;
  const pagination = reportData?.data?.pagination;

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setPage(1); // Reset to first page on filter change
    setShowModal(false);
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
    }).format(value);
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
    // Generate CSV content
    const headers = [
      'Tanggal',
      'Tipe Transaksi',
      'No. Bukti',
      'Deskripsi',
      'Kode Akun',
      'Nama Akun',
      'Debit',
      'Kredit',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    filteredTransactions.forEach(tx => {
      (tx.details || []).forEach(detail => {
        const row = [
          `"${formatDate(tx.date)}"`,
          `"${tx.source}"`, // Using source as transaction type/source
          `"${tx.transaction_number}"`,
          `"${tx.description.replace(/"/g, '""')}"`, // Escape quotes
          `"${detail.account_code}"`,
          `"${detail.account_name.replace(/"/g, '""')}"`,
          detail.debit,
          detail.credit,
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
      `Journal_Transactions_${filters.startDate?.toISOString().split('T')[0]}_${filters.endDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRefetch = () => {
    refetch();
  };

  if (showModal) {
    return (
      <ModalFilterAllJournal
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
              <DropdownMenuItem onClick={handlePrint}>
                {t('export_pdf') || 'PDF'}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportExcel}>
                {t('export_excel') || 'Excel'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant='outline'
            size='sm'
            onClick={handleRefetch}
            className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            {t('refresh') || 'Refresh'}
          </Button>
        </div>
      </div>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 md:p-12 min-h-[29.7cm] mx-auto max-w-[21cm] md:max-w-[29.7cm] print:max-w-none print:w-full print:border-none print:shadow-none print:m-0 print:min-h-0'>
        {/* Report Header */}
        <div className='text-center mb-12'>
          <h1 className='text-[#990000] text-3xl font-bold uppercase tracking-wide mb-2'>
            {t('all_journal_transactions') || 'Keseluruhan Jurnal'}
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

        {/* Transactions List */}
        <div className='space-y-10'>
          {isLoading ? (
            <div className='text-center py-20 text-stone-500'>
              {t('loading_data') || 'Sedang memuat data...'}
            </div>
          ) : filteredTransactions.length > 0 ? (
            filteredTransactions.map(transaction => (
              <div key={transaction.id} className='break-inside-avoid'>
                <div className='mb-4 text-sm'>
                  <div className='grid grid-cols-2 gap-x-8 gap-y-1'>
                    {/* Left Column */}
                    <div className='grid grid-cols-[120px_auto] gap-2'>
                      <div className='font-bold text-stone-800'>Tanggal</div>
                      <div>: {formatDate(transaction.date)}</div>

                      <div className='font-bold text-stone-800'>
                        Tipe Transaksi
                      </div>
                      <div>: {transaction.source}</div>

                      <div className='font-bold text-stone-800'>Status</div>
                      <div className='flex items-center gap-1'>
                        :{' '}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                            transaction.status === 'POSTED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : transaction.status === 'DRAFT'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : transaction.status === 'VOID'
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : 'bg-stone-50 text-stone-700 border-stone-200'
                          }`}
                        >
                          {transaction.status}
                        </span>
                      </div>
                    </div>

                    {/* Right Column */}
                    <div className='grid grid-cols-[120px_auto] gap-2'>
                      <div className='font-bold text-stone-800'>
                        No. Trans #
                      </div>
                      <div
                        className='cursor-pointer hover:text-blue-600 hover:underline font-medium text-primary'
                        onClick={() =>
                          onDetailClick?.(transaction.transaction_number)
                        }
                      >
                        : {transaction.transaction_number}
                      </div>

                      <div className='font-bold text-stone-800'>Referensi</div>
                      <div>: {transaction.reference || '-'}</div>

                      <div className='font-bold text-stone-800'>
                        Dibuat Oleh
                      </div>
                      <div>: {transaction.inputter_info || '-'}</div>
                    </div>
                  </div>

                  {/* Description Row - Full Width */}
                  <div className='mt-2 grid grid-cols-[120px_auto] gap-2 border-t border-dashed border-stone-200 pt-2'>
                    <div className='font-bold text-stone-800'>Deskripsi</div>
                    <div className='italic text-stone-600'>
                      : {transaction.description || '-'}
                    </div>
                  </div>
                </div>

                {/* Details Table */}
                <div className='w-full'>
                  <table className='w-full text-sm'>
                    <thead>
                      <tr>
                        <th className='text-left py-1.5 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase text-xs w-[150px]'>
                          Kode Perkiraan
                        </th>
                        <th className='text-left py-1.5 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase text-xs'>
                          Nama Perkiraan
                        </th>
                        <th className='text-right py-1.5 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase text-xs w-[150px]'>
                          Debit
                        </th>
                        <th className='text-right py-1.5 font-bold text-[#003366] border-b-2 border-t-2 border-[#003366] uppercase text-xs w-[150px]'>
                          Kredit
                        </th>
                      </tr>
                    </thead>
                    <tbody className='font-sans text-stone-800'>
                      {(transaction.details || []).map((detail, idx) => (
                        <tr key={idx} className='hover:bg-stone-50'>
                          <td className='py-2 align-top'>
                            {detail.account_code}
                          </td>
                          <td className='py-2 align-top'>
                            {detail.account_name}
                          </td>
                          <td className='py-2 text-right align-top'>
                            {formatCurrency(detail.debit)}
                          </td>
                          <td className='py-2 text-right align-top'>
                            {formatCurrency(detail.credit)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2}></td>
                        <td className='border-t border-black py-2 text-right font-bold text-[#003366]'>
                          {formatCurrency(transaction.total_debit || 0)}
                        </td>
                        <td className='border-t border-black py-2 text-right font-bold text-[#003366]'>
                          {formatCurrency(transaction.total_credit || 0)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            ))
          ) : (
            <div className='text-center py-20 text-stone-500'>
              Data tidak ditemukan
            </div>
          )}
        </div>

        {/* Grand Totals */}
        {grandTotals && !isLoading && filteredTransactions.length > 0 && (
          <div className='mt-12 mb-8 break-inside-avoid'>
            <div className='w-full border-t-4 border-double border-stone-800 mb-2'></div>
            <div className='flex justify-end gap-12 text-sm font-bold text-[#990000] uppercase tracking-wider'>
              <div className='flex flex-col items-end gap-1'>
                <span>Total Debit</span>
                <span className='text-xl'>
                  {formatCurrency(grandTotals.total_debit)}
                </span>
              </div>
              <div className='flex flex-col items-end gap-1'>
                <span>Total Kredit</span>
                <span className='text-xl'>
                  {formatCurrency(grandTotals.total_credit)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination && pagination.total_pages > 1 && (
          <div className='mt-8 flex items-center justify-between border-t border-stone-200 pt-4 print:hidden'>
            <div className='text-sm text-stone-500'>
              Halaman {pagination.page} dari {pagination.total_pages} (Total{' '}
              {pagination.total} Transaksi)
            </div>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1 || isLoading}
              >
                <ChevronLeft className='h-4 w-4' />
                Sebelumnya
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() =>
                  setPage(p => Math.min(pagination.total_pages, p + 1))
                }
                disabled={page === pagination.total_pages || isLoading}
              >
                Selanjutnya
                <ChevronRight className='h-4 w-4' />
              </Button>
            </div>
          </div>
        )}

        {/* Report Footer Area */}
        <div className='mt-16 pt-4 border-t-2 border-stone-800'>
          <div className='flex justify-between items-center text-xs text-stone-600 font-mono'>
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
            <div>Halaman {page}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllJournalTransactions;
