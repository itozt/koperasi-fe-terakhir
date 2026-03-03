'use client';
import { Download, FileDown, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetGeneralJournalListing } from '@/hooks/general_ledger/new/reports/useGetGeneralJournalListing';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterGeneralJournalUmum, {
  FilterParams,
} from './_components/modal-filter-general-journal-listing';

interface GeneralJournalUmumProps {
  onDetailClick?: (journalNo: string) => void;
}

const GeneralJournalUmum: React.FC<GeneralJournalUmumProps> = ({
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
    status: 'all',
    currencyCode: '',
  });

  // Use the hook for data fetching
  const {
    data: reportData,
    isLoading,
    refetch,
  } = useGetGeneralJournalListing({
    start_date: filters.startDate
      ? filters.startDate.toISOString().split('T')[0]
      : '',
    end_date: filters.endDate
      ? filters.endDate.toISOString().split('T')[0]
      : '',
    status: filters.status,
    currency_code: filters.currencyCode,
  });

  const journalHeaders = reportData?.data?.data || [];
  const grandTotal = reportData?.data?.grand_total;
  const reportInfo = reportData?.data?.report_info;

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const formatCurrency = (value: number | string): string => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
    }).format(Number(value));
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  const handleJournalClick = (journalNo: string) => {
    if (onDetailClick) {
      onDetailClick(journalNo);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const headers = [
      'Nomor Jurnal',
      'Tanggal',
      'No. Transaksi',
      'Keterangan',
      'Status',
      'Akun',
      'Nama Akun',
      'Memo',
      'Debit',
      'Kredit',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    journalHeaders.forEach(header => {
      header.entries.forEach(entry => {
        const row = [
          `"${header.journal_id}"`,
          `"${formatDate(header.transaction_date)}"`,
          `"${header.transaction_number}"`,
          `"${header.description.replace(/"/g, '""')}"`,
          `"${header.status}"`,
          `"${entry.account_no}"`,
          `"${entry.account_name.replace(/"/g, '""')}"`,
          `"${(entry.memo || '').replace(/"/g, '""')}"`,
          entry.debit,
          entry.credit,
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
      `General_Journal_Listing_${filters.startDate?.toISOString().split('T')[0]}_${filters.endDate?.toISOString().split('T')[0]}.csv`,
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
      <ModalFilterGeneralJournalUmum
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

      <style type='text/css' media='print'>
        {`
          @page { size: landscape; margin: 10mm; }
          body { -webkit-print-color-adjust: exact; }
        `}
      </style>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 min-h-[21cm] mx-auto w-full max-w-[29.7cm] print:w-full print:max-w-none print:border-none print:shadow-none print:m-0 print:p-0 print:min-h-0'>
        {/* Report Header */}
        <div className='mb-8 relative text-center border-b-2 border-stone-800 pb-6'>
          <h1 className='text-[#990000] text-3xl font-bold font-sans tracking-wide mb-2 uppercase'>
            {reportInfo?.name || t('general_journal') || 'Laporan Jurnal Umum'}
          </h1>
          <div className='text-stone-800 text-sm space-y-1'>
            <div>
              Periode:{' '}
              <span className='font-bold'>
                {reportInfo?.period ||
                  `${formatDate(filters.startDate?.toISOString() || '')} s/d ${formatDate(filters.endDate?.toISOString() || '')}`}
              </span>
            </div>
            {reportInfo?.currency_display && (
              <div>
                Mata Uang:{' '}
                <span className='font-bold'>{reportInfo.currency_display}</span>
              </div>
            )}
          </div>
        </div>

        {/* Journal Entries List */}
        {isLoading ? (
          <div className='text-center py-20 text-stone-500'>
            {t('loading_data') || 'Sedang memuat data...'}
          </div>
        ) : journalHeaders.length > 0 ? (
          <div className='space-y-8'>
            {journalHeaders.map(header => (
              <div key={header.journal_id} className='break-inside-avoid'>
                {/* Header Information */}
                <div className='bg-stone-50 p-4 mb-3 rounded-lg border border-stone-200 flex justify-between items-start shadow-sm'>
                  <div className='grid grid-cols-[auto_1fr] gap-x-8 gap-y-1.5 text-sm'>
                    <div className='font-bold text-stone-600'>Journal ID</div>
                    <div className='font-mono text-stone-800'>
                      : #{header.journal_id}
                    </div>

                    <div className='font-bold text-stone-600'>
                      No. Transaksi
                    </div>
                    <div className='font-bold text-primary'>
                      :{' '}
                      <button
                        onClick={() =>
                          handleJournalClick(header.transaction_number)
                        }
                        className='hover:underline hover:text-blue-700 font-medium'
                      >
                        {header.transaction_number}
                      </button>
                    </div>

                    <div className='font-bold text-stone-600'>Tanggal</div>
                    <div>: {formatDate(header.transaction_date)}</div>

                    <div className='font-bold text-stone-600'>Keterangan</div>
                    <div className='italic text-stone-700'>
                      : {header.description}
                    </div>
                  </div>
                  <div className='text-right'>
                    <div
                      className={`text-[10px] font-bold px-2.5 py-1 rounded border uppercase tracking-wide ${
                        header.status === 'POSTED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : header.status === 'DRAFT'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : header.status === 'VOID'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-stone-50 text-stone-700 border-stone-200'
                      }`}
                    >
                      {header.status}
                    </div>
                  </div>
                </div>

                {/* Entries Table */}
                <table className='w-full text-xs border-collapse'>
                  <thead>
                    <tr className='border-b border-stone-300'>
                      <th className='py-2 text-center font-bold text-stone-600 w-[5%] pl-4'>
                        No
                      </th>
                      <th className='py-2 text-left font-bold text-stone-600 w-[12%]'>
                        Akun
                      </th>
                      <th className='py-2 text-left font-bold text-stone-600 w-[23%]'>
                        Nama Akun
                      </th>
                      <th className='py-2 text-left font-bold text-stone-600 w-[25%]'>
                        Memo
                      </th>
                      <th className='py-2 text-right font-bold text-stone-600 w-[17.5%]'>
                        Debit
                      </th>
                      <th className='py-2 text-right font-bold text-stone-600 w-[17.5%] pr-4'>
                        Kredit
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {header.entries.map((entry, idx) => (
                      <tr
                        key={idx}
                        className='border-b border-stone-100 last:border-0 hover:bg-stone-50'
                      >
                        <td className='py-2 pl-4 text-center text-stone-600 font-mono text-xs'>
                          {entry.seq}
                        </td>
                        <td className='py-2 text-stone-800'>
                          {entry.account_no}
                        </td>
                        <td className='py-2 text-stone-800'>
                          {entry.account_name}
                        </td>
                        <td className='py-2 text-stone-500 italic'>
                          {entry.memo || '-'}
                        </td>
                        <td className='py-2 text-right text-stone-800'>
                          {formatCurrency(entry.debit)}
                        </td>
                        <td className='py-2 pr-4 text-right text-stone-800'>
                          {formatCurrency(entry.credit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  {/* Subtotal per Transaction */}
                  <tfoot>
                    <tr className='bg-primary/5 border-t border-primary/20'>
                      <td
                        colSpan={3}
                        className='py-2 text-right font-bold text-primary text-[10px] uppercase pr-4'
                      >
                        Total Transaksi
                      </td>
                      <td className='py-2 text-right font-bold text-primary border-t border-primary/20'>
                        {formatCurrency(
                          header.entries.reduce(
                            (sum, e) => sum + Number(e.debit),
                            0,
                          ),
                        )}
                      </td>
                      <td className='py-2 pr-4 text-right font-bold text-primary border-t border-primary/20'>
                        {/* Assuming balanced, but calculating just in case */}
                        {formatCurrency(
                          header.entries.reduce(
                            (sum, e) => sum + Number(e.credit),
                            0,
                          ),
                        )}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ))}
          </div>
        ) : (
          <div className='text-center py-16 text-stone-500'>
            <p className='text-lg font-medium'>
              {t('no_data_available') || 'Tidak ada data tersedia'}
            </p>
            <p className='text-sm mt-2'>
              {t('try_changing_filter') ||
                'Coba ubah parameter filter untuk melihat data'}
            </p>
          </div>
        )}

        {/* Grand Total Footer */}
        {grandTotal && !isLoading && journalHeaders.length > 0 && (
          <div className='mt-10 break-inside-avoid'>
            <div className='flex justify-end items-center gap-4 border-t-4 border-double border-stone-800 pt-4'>
              <div className='text-right font-bold text-[#990000] uppercase tracking-widest text-sm'>
                Grand Total
              </div>
              <div className='flex gap-8'>
                <div className='text-right'>
                  <div className='text-xs text-stone-500 uppercase font-semibold'>
                    Total Debit
                  </div>
                  <div className='text-xl font-bold text-[#990000]'>
                    {formatCurrency(grandTotal.debit)}
                  </div>
                </div>
                <div className='text-right'>
                  <div className='text-xs text-stone-500 uppercase font-semibold'>
                    Total Kredit
                  </div>
                  <div className='text-xl font-bold text-[#990000]'>
                    {formatCurrency(grandTotal.credit)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Report Footer Information */}
        <div className='mt-16 pt-4 border-t-2 border-stone-800 text-center relative'>
          <div className='text-[10px] text-stone-600'>
            ACCURATE Accounting System Report
          </div>
          <div className='absolute bottom-0 left-0 text-[10px] text-stone-600'>
            Tercetak pada{' '}
            {reportInfo?.generated_at
              ? new Intl.DateTimeFormat('id-ID', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                }).format(new Date(reportInfo.generated_at))
              : new Date().toLocaleDateString('id-ID')}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeneralJournalUmum;
