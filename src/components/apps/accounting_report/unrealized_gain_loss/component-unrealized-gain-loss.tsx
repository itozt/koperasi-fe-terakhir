'use client';
import { Download, FileText, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetUnrealizedGainLoss } from '@/hooks/general_ledger/useGetUnrealizedGainLoss';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterUnrealizedGainLoss from './_components/modal-filter-unrealized-gain-loss';

interface FilterParams {
  startPeriod: Date | null;
  endPeriod: Date | null;
  currencyCode: string;
}

interface UnrealizedGainLossProps {
  onDetailClick?: (accountName: string) => void;
}

const UnrealizedGainLoss: React.FC<UnrealizedGainLossProps> = ({
  onDetailClick,
}) => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(false);

  // Default filter setup
  const defaultStartPeriod = new Date();
  defaultStartPeriod.setMonth(0); // January of current year

  const [filters, setFilters] = useState<FilterParams>({
    startPeriod: defaultStartPeriod,
    endPeriod: new Date(),
    currencyCode: 'ALL',
  });

  // Use the hook for data fetching
  const { data: reportData } = useGetUnrealizedGainLoss({
    startPeriod: filters.startPeriod || undefined,
    endPeriod: filters.endPeriod || undefined,
    currencyCode: filters.currencyCode,
  });

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatNumber = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    if (!reportData) return;

    // Generate CSV content
    const headers = [
      'Mata Uang',
      'Nama Akun Perkiraan',
      'Bulan',
      'Nilai Asing',
      'Nilai Domestik (Bulan)',
      'Kurs Akhir Bulan',
      'Nilai Domestik (Akhir Bulan)',
      'Untung/Rugi',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    reportData.groupedData.forEach(group => {
      // Currency Header Row
      rows.push(`"${group.currencyName}",,,,,,,`);

      group.details.forEach(detail => {
        const row = [
          '', // Empty currency column for detail rows
          `"${detail.accountName.replace(/"/g, '""')}"`,
          `"${detail.period}"`,
          detail.foreignValue,
          detail.bookValue,
          detail.closingRate,
          detail.marketValue,
          detail.unrealizedGainLoss,
        ];
        rows.push(row.join(','));
      });

      // Add subtotal
      rows.push(
        ['', '', '', '', '', '', '', group.subTotalUnrealized].join(','),
      );
      rows.push(''); // Empty line between currencies
    });

    // Add grand total
    rows.push(
      ['', '', '', '', '', '', '', reportData.grandTotalUnrealized].join(','),
    );

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Unrealized_Gain_Loss_${filters.startPeriod ? filters.startPeriod.toISOString().split('T')[0] : 'start'}_${filters.endPeriod ? filters.endPeriod.toISOString().split('T')[0] : 'end'}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterUnrealizedGainLoss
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
          .print-break-inside-avoid { break-inside: avoid; }
        `}
      </style>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 md:p-12 min-h-[21cm] mx-auto max-w-[29.7cm] print:max-w-none print:w-full print:border-none print:shadow-none print:m-0 print:min-h-0 overflow-x-auto'>
        {/* Report Header */}
        <div className='text-center mb-8'>
          <h1 className='text-[#990000] text-3xl font-bold mb-2'>
            {t('unrealized_gain_loss') || 'Laba/Rugi Tidak Terealisasi'}
          </h1>
          <div className='text-stone-800 text-sm tracking-wide'>
            Dari Periode{' '}
            <span className='font-bold'>
              {filters.startPeriod
                ? new Intl.DateTimeFormat('id-ID', {
                    month: 'long',
                    year: 'numeric',
                  }).format(filters.startPeriod)
                : '-'}
            </span>{' '}
            s/d{' '}
            <span className='font-bold'>
              {filters.endPeriod
                ? new Intl.DateTimeFormat('id-ID', {
                    month: 'long',
                    year: 'numeric',
                  }).format(filters.endPeriod)
                : '-'}
            </span>
          </div>
        </div>

        {/* Report Content */}
        {reportData && reportData.groupedData.length > 0 ? (
          <div className='space-y-4'>
            {/* Main Table Structure */}
            <div className='min-w-[900px]'>
              {/* Header Row */}
              <div className='grid grid-cols-[3fr_2fr_1.5fr_2fr_1.5fr_2fr_1.5fr] gap-4 pb-2 border-b-2 border-[#003366] mb-4 text-[#003366] font-bold text-sm'>
                <div className='pl-2'>
                  {t('account_name') || 'Nama Akun Perkiraan'}
                </div>
                <div>{t('month') || 'Bulan'}</div>
                <div className='text-right'>
                  {t('foreign_value') || 'Nilai Asing'}
                </div>
                <div className='text-right'>
                  {t('book_value_monthly') || 'Nilai Domestik (Bulan)'}
                </div>
                <div className='text-right'>
                  {t('closing_rate') || 'Kurs Akhir Bulan'}
                </div>
                <div className='text-right'>
                  {t('market_value_month_end') ||
                    'Nilai Domestik (Akhir Bulan)'}
                </div>
                <div className='text-right'>
                  {t('gain_loss') || 'Untung/Rugi'}
                </div>
              </div>

              {/* Data Rows */}
              {reportData.groupedData.map((currencyGroup, groupIndex) => (
                <div key={groupIndex} className='mb-6 print-break-inside-avoid'>
                  {/* Currency Group Header */}
                  <div className='mb-2'>
                    <h3 className='font-bold text-stone-900'>
                      {currencyGroup.currencyName}
                    </h3>
                  </div>

                  {/* Transaction Details */}
                  <div className='space-y-1 mb-3'>
                    {currencyGroup.details.map((detail, detailIndex) => (
                      <div
                        key={detailIndex}
                        className='grid grid-cols-[3fr_2fr_1.5fr_2fr_1.5fr_2fr_1.5fr] gap-4 text-xs hover:bg-stone-50 py-0.5'
                      >
                        <div className='pl-6'>
                          <button
                            onClick={() =>
                              onDetailClick && onDetailClick(detail.accountName)
                            }
                            className='hover:text-blue-600 hover:underline text-left text-stone-700'
                          >
                            {detail.accountName}
                          </button>
                        </div>
                        <div className='text-stone-700'>{detail.period}</div>
                        <div className='text-right text-stone-700'>
                          {formatNumber(detail.foreignValue)}
                        </div>
                        <div className='text-right text-stone-700'>
                          {formatCurrency(detail.bookValue)}
                        </div>
                        <div className='text-right text-stone-700'>
                          {formatNumber(detail.closingRate)}
                        </div>
                        <div className='text-right text-stone-700'>
                          {formatCurrency(detail.marketValue)}
                        </div>
                        <div className='text-right text-stone-700'>
                          {detail.unrealizedGainLoss < 0 ? '(' : ''}
                          {formatCurrency(Math.abs(detail.unrealizedGainLoss))}
                          {detail.unrealizedGainLoss < 0 ? ')' : ''}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal */}
                  <div className='grid grid-cols-[3fr_2fr_1.5fr_2fr_1.5fr_2fr_1.5fr] gap-4 pt-1'>
                    <div className='col-span-2'></div>
                    <div className='border-t-2 border-[#003366] mb-1'></div>
                    <div className='border-t-2 border-[#003366] mb-1'></div>
                    <div className='col-span-1'></div>
                    <div className='border-t-2 border-[#003366] mb-1'></div>
                    <div className='border-t-2 border-[#003366] mb-1'></div>
                  </div>
                  <div className='grid grid-cols-[3fr_2fr_1.5fr_2fr_1.5fr_2fr_1.5fr] gap-4 pb-1'>
                    <div className='col-span-2'></div>
                    {/* Placeholder for subtotal foreign value if needed, otherwise empty */}
                    <div className='text-right font-bold text-[#003366]'>
                      {/* Calculated locally if needed, but not in mock data */}
                      {formatNumber(
                        currencyGroup.details.reduce(
                          (acc, d) => acc + d.foreignValue,
                          0,
                        ),
                      )}
                    </div>
                    <div className='text-right font-bold text-[#003366]'>
                      {formatCurrency(
                        currencyGroup.details.reduce(
                          (acc, d) => acc + d.bookValue,
                          0,
                        ),
                      )}
                    </div>
                    <div className='col-span-1'></div>
                    <div className='text-right font-bold text-[#003366]'>
                      {formatCurrency(
                        currencyGroup.details.reduce(
                          (acc, d) => acc + d.marketValue,
                          0,
                        ),
                      )}
                    </div>
                    <div className='text-right font-bold text-[#003366]'>
                      {currencyGroup.subTotalUnrealized < 0 ? '(' : ''}
                      {formatCurrency(
                        Math.abs(currencyGroup.subTotalUnrealized),
                      )}
                      {currencyGroup.subTotalUnrealized < 0 ? ')' : ''}
                    </div>
                  </div>
                  {/* Bottom borders for Subtotal */}
                  <div className='grid grid-cols-[3fr_2fr_1.5fr_2fr_1.5fr_2fr_1.5fr] gap-4'>
                    <div className='col-span-2'></div>
                    <div className='border-b-2 border-[#003366]'></div>
                    <div className='border-b-2 border-[#003366]'></div>
                    <div className='col-span-1'></div>
                    <div className='border-b-2 border-[#003366]'></div>
                    <div className='border-b-2 border-[#003366]'></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Grand Total - Hidden in visual reference but often required, keeping simplistic or matching subtotal style */}
            {reportData.groupedData.length > 1 && (
              <div className='grid grid-cols-[3fr_2fr_1.5fr_2fr_1.5fr_2fr_1.5fr] gap-4 pt-4 border-t-4 border-transparent'>
                <div className='col-span-6 text-right font-bold text-[#003366] uppercase pr-4'>
                  {t('grand_total') || 'Grand Total'}
                </div>
                <div className='text-right font-bold text-[#003366] border-b-4 border-double border-[#003366]'>
                  {reportData.grandTotalUnrealized < 0 ? '(' : ''}
                  {formatCurrency(Math.abs(reportData.grandTotalUnrealized))}
                  {reportData.grandTotalUnrealized < 0 ? ')' : ''}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className='text-center py-16 text-stone-500'>
            <p className='text-lg font-medium'>
              {t('no_data_available') ||
                'Tidak ada data untuk periode yang dipilih'}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className='mt-8 pt-2 border-t border-stone-800 text-center'>
          <p className='text-[10px] text-stone-600'>
            ACCURATE Accounting System Report
          </p>
        </div>
      </div>
    </div>
  );
};

export default UnrealizedGainLoss;
