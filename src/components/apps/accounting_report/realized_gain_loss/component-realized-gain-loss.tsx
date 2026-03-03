'use client';
import { Download, FileText, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetRealizedGainLoss } from '@/hooks/general_ledger/new/reports/useGetRealizedGainLoss';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterRealizedGainLoss, {
  FilterParams,
} from './_components/modal-filter-realized-gain-loss';

interface RealizedGainLossProps {
  onDetailClick?: (paymentNo: string) => void;
}

const RealizedGainLoss: React.FC<RealizedGainLossProps> = ({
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
    includeZeroBalance: false,
  });

  // Use the hook for data fetching
  const { data: reportData, refetch } = useGetRealizedGainLoss({
    start_date: filters.startDate
      ? filters.startDate.toISOString().split('T')[0]
      : '',
    end_date: filters.endDate
      ? filters.endDate.toISOString().split('T')[0]
      : '',
    include_zero_balance: filters.includeZeroBalance,
  });

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const formatCurrency = (value: number | string): string => {
    const numValue = Number(value);
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numValue);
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

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!reportData?.data) return;

    // Generate CSV content
    const headers = [
      'Mata Uang',
      'Nomor Pembayaran',
      'Tanggal',
      'No. Faktur',
      'Deskripsi',
      'Book Value',
      'Actual Value',
      'Untung/Rugi',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    reportData.data.groups.forEach(group => {
      group.items.forEach(tx => {
        const row = [
          `"${group.currency_name}"`,
          `"${tx.payment_number}"`,
          `"${formatDate(tx.payment_date)}"`,
          `"${tx.invoice_number}"`,
          `"${tx.description.replace(/"/g, '""')}"`,
          Number(tx.book_value).toFixed(2),
          Number(tx.actual_value).toFixed(2),
          Number(tx.gain_loss_amount).toFixed(2),
        ];
        rows.push(row.join(','));
      });

      // Add subtotal
      rows.push(
        [
          `"${group.currency_name} - Subtotal"`,
          '',
          '',
          '',
          '',
          '',
          '',
          Number(group.subtotal_gain_loss).toFixed(2),
        ].join(','),
      );
      rows.push(''); // Empty line between currencies
    });

    // Add grand total
    rows.push(
      [
        '"GRAND TOTAL"',
        '',
        '',
        '',
        '',
        '',
        '',
        Number(reportData.data.grand_total_gain_loss).toFixed(2),
      ].join(','),
    );

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Realized_Gain_Loss_${filters.startDate?.toISOString().split('T')[0]}_${filters.endDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterRealizedGainLoss
        open={showModal}
        onOpenChange={setShowModal}
        onApplyFilter={handleFilterApply}
        defaultFilters={filters}
      />
    );
  }

  const groups = reportData?.data?.groups || [];
  const reportInfo = reportData?.data?.report_info;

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
                {t('export') || 'Export'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuItem onClick={handleExportExcel}>
                <FileText className='mr-2 h-4 w-4' />
                {t('export_csv') || 'Export to CSV'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant='outline'
            size='sm'
            onClick={handlePrint}
            className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
          >
            <Printer className='h-4 w-4' />
            {t('print') || 'Print'}
          </Button>

          <Button
            variant='outline'
            size='sm'
            onClick={() => refetch()}
            className='gap-2 font-semibold bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
          >
            <RefreshCw className='h-4 w-4' />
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
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 md:p-12 min-h-[21cm] mx-auto max-w-[29.7cm] print:max-w-none print:w-full print:border-none print:shadow-none print:m-0 print:min-h-0 overflow-x-auto'>
        {/* Report Header */}
        <div className='text-center mb-10'>
          <h1 className='text-[#990000] text-2xl font-bold font-sans mb-2'>
            {reportInfo?.report_title ||
              t('realized_gain_loss') ||
              'Laba/Rugi Terealisasi'}
          </h1>
          <div className='text-stone-800 text-sm tracking-wide'>
            Dari{' '}
            <span className='font-bold'>
              {filters.startDate
                ? new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }).format(filters.startDate)
                : '-'}
            </span>{' '}
            s/d{' '}
            <span className='font-bold'>
              {filters.endDate
                ? new Intl.DateTimeFormat('id-ID', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  }).format(filters.endDate)
                : '-'}
            </span>
          </div>
        </div>

        {/* Report Content */}
        {groups.length > 0 ? (
          <div className='w-full overflow-x-auto'>
            <table className='w-full text-xs font-sans border-collapse min-w-[1000px]'>
              <thead>
                <tr className='bg-stone-50'>
                  <th className='text-left py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[12%]'>
                    {t('payment_number') || 'No. Pembayaran'}
                  </th>
                  <th className='text-left py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[10%]'>
                    {t('date') || 'Tanggal'}
                  </th>
                  <th className='text-left py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[12%]'>
                    {t('reference') || 'Referensi'}
                  </th>
                  <th className='text-left py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[26%]'>
                    {t('description') || 'Deskripsi'}
                  </th>
                  <th className='text-right py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[13%]'>
                    {t('book_value') || 'Nilai Buku'}
                  </th>
                  <th className='text-right py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[13%]'>
                    {t('actual_value') || 'Nilai Aktual'}
                  </th>
                  <th className='text-right py-2 px-3 font-bold text-[#003366] border-y-2 border-[#003366] w-[14%]'>
                    {t('gain_loss') || 'Laba/Rugi'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {groups.map((currencyGroup, groupIndex) => (
                  <React.Fragment key={groupIndex}>
                    {/* Currency Header Row */}
                    <tr className='bg-stone-100'>
                      <td
                        colSpan={7}
                        className='py-2 px-3 font-bold uppercase tracking-wider text-stone-700 text-xs border-b border-stone-200'
                      >
                        {currencyGroup.currency_name} (
                        {currencyGroup.currency_code})
                      </td>
                    </tr>

                    {/* Transactions */}
                    {currencyGroup.items.map((tx, txIndex) => {
                      const gainLoss = Number(tx.gain_loss_amount);
                      return (
                        <tr
                          key={txIndex}
                          className='hover:bg-stone-50 border-b border-stone-100 transition-colors'
                        >
                          <td className='py-2 px-3 align-top font-medium text-stone-900'>
                            <button
                              onClick={() =>
                                onDetailClick &&
                                onDetailClick(tx.payment_number)
                              }
                              className='hover:text-primary hover:underline font-medium text-left'
                            >
                              {tx.payment_number}
                            </button>
                          </td>
                          <td className='py-2 px-3 align-top text-stone-600 tabular-nums'>
                            {formatDate(tx.payment_date)}
                          </td>
                          <td className='py-2 px-3 align-top text-stone-600 break-words'>
                            {tx.invoice_number || '-'}
                          </td>
                          <td className='py-2 px-3 align-top text-stone-600 break-words'>
                            {tx.description}
                          </td>
                          <td className='py-2 px-3 align-top text-right text-stone-600 tabular-nums'>
                            {formatCurrency(tx.book_value)}
                          </td>
                          <td className='py-2 px-3 align-top text-right text-stone-600 tabular-nums'>
                            {formatCurrency(tx.actual_value)}
                          </td>
                          <td
                            className={`py-2 px-3 align-top text-right font-semibold tabular-nums ${
                              gainLoss >= 0 ? 'text-green-700' : 'text-red-700'
                            }`}
                          >
                            {gainLoss < 0 ? '(' : ''}
                            {formatCurrency(Math.abs(gainLoss))}
                            {gainLoss < 0 ? ')' : ''}
                          </td>
                        </tr>
                      );
                    })}

                    {/* Subtotal */}
                    <tr className='bg-stone-50/50'>
                      <td
                        colSpan={5}
                        className='py-2 px-3 text-right italic font-semibold text-stone-600'
                      >
                        Total {currencyGroup.currency_code}
                      </td>
                      <td
                        colSpan={2}
                        className='py-2 px-3 text-right font-bold text-stone-900 tabular-nums border-t border-stone-300'
                      >
                        {Number(currencyGroup.subtotal_gain_loss) < 0
                          ? '('
                          : ''}
                        {formatCurrency(
                          Math.abs(Number(currencyGroup.subtotal_gain_loss)),
                        )}
                        {Number(currencyGroup.subtotal_gain_loss) < 0
                          ? ')'
                          : ''}
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>

              {/* Grand Total */}
              <tfoot>
                <tr>
                  <td colSpan={7} className='h-6'></td>
                </tr>
                <tr className='border-t-4 border-double border-stone-400 bg-stone-50'>
                  <td
                    colSpan={5}
                    className='py-3 px-3 text-right font-bold text-[#003366] text-sm uppercase tracking-wide'
                  >
                    GRAND TOTAL
                  </td>
                  <td
                    colSpan={2}
                    className='py-3 px-3 text-right font-bold text-[#003366] text-sm tabular-nums'
                  >
                    {Number(reportData?.data?.grand_total_gain_loss || 0) < 0
                      ? '('
                      : ''}
                    {formatCurrency(
                      Math.abs(
                        Number(reportData?.data?.grand_total_gain_loss || 0),
                      ),
                    )}
                    {Number(reportData?.data?.grand_total_gain_loss || 0) < 0
                      ? ')'
                      : ''}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className='text-center py-20 text-stone-500 italic'>
            {t('no_data_available') || 'Data tidak ditemukan'}
          </div>
        )}

        {/* Report Footer */}
        <div className='mt-16 pt-4 border-t-2 border-stone-800 break-inside-avoid print:mt-auto'>
          <div className='flex justify-between items-center text-xs text-stone-600'>
            <div>{reportInfo?.company_name || 'PT MAJU MUNDUR SEJAHTERA'}</div>
            <div>
              {t('printed_on') || 'Dicetak pada'}:{' '}
              {new Intl.DateTimeFormat('id-ID', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              }).format(new Date())}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealizedGainLoss;
