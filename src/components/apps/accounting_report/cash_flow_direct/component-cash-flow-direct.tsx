'use client';

import { format } from 'date-fns';
import { Download, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetCashFlowDirect } from '@/hooks/general_ledger/new/reports';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  type CashFlowDirectFilterParams,
  ModalFilterCashFlowDirect,
} from './_components/modal-filter-cash-flow-direct';

const ComponentCashFlowDirect = () => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);
  const [filterParams, setFilterParams] = useState<CashFlowDirectFilterParams>({
    startDate: null,
    endDate: null,
  });

  const { data, isLoading, refetch } = useGetCashFlowDirect(
    {
      start_date: filterParams.startDate
        ? format(filterParams.startDate, 'yyyy-MM-dd')
        : '',
      end_date: filterParams.endDate
        ? format(filterParams.endDate, 'yyyy-MM-dd')
        : '',
      branch_id: filterParams.branchId,
    },
    !!filterParams.startDate && !!filterParams.endDate,
  );

  const reportData = data?.data;

  const handleApplyFilter = (params: CashFlowDirectFilterParams) => {
    setFilterParams(params);
    setShowModal(false);
  };

  const handleRefetch = () => {
    refetch();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    // TODO: Implement Excel export
  };

  const handleExportPDF = () => {
    // TODO: Implement PDF export
  };

  const formatCurrency = (value: string | number | undefined) => {
    if (value === undefined) return '0';
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const formatMonthYear = (dateStr: string | undefined) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return format(date, 'MMMM yyyy');
  };

  const renderRow = (
    label: string,
    value: string | number | undefined,
    indent: boolean = true,
  ) => {
    return (
      <div className='flex justify-between py-1 text-stone-900 leading-tight'>
        <span className={indent ? 'pl-4' : 'pl-2'}>{label}</span>
        <span className='text-right min-w-[150px] tabular-nums'>
          {formatCurrency(value)}
        </span>
      </div>
    );
  };

  return (
    <div className='space-y-5'>
      {/* Outer Container */}
      <div className='w-full bg-stone-100 dark:bg-stone-900 min-h-screen p-4 md:p-8 font-sans print:p-0 print:bg-white'>
        {/* Toolbar */}
        <div className='mb-6 flex items-center justify-between gap-3 flex-wrap print:hidden'>
          <div className='flex gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setShowModal(true)}
              className='bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
            >
              <Filter className='h-4 w-4 mr-2' />
              {t('change_filter') || 'Ubah Filter'}
            </Button>
          </div>

          <div className='flex gap-2'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  size='sm'
                  className='bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
                >
                  <Download className='h-4 w-4 mr-2' />
                  {t('export') || 'Ekspor'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={handleExportPDF}>
                  PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportExcel}>
                  Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant='outline'
              size='sm'
              onClick={handlePrint}
              className='bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
            >
              <Printer className='h-4 w-4 mr-2' />
              {t('print') || 'Print'}
            </Button>

            <Button
              variant='outline'
              size='sm'
              onClick={handleRefetch}
              disabled={isLoading}
              className='bg-white dark:bg-stone-800 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-50 dark:hover:bg-stone-700'
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`}
              />
              {t('refresh') || 'Refresh'}
            </Button>
          </div>
        </div>

        {/* Report Paper Container */}
        <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 md:p-12 min-h-[29.7cm] mx-auto max-w-[21cm] print:max-w-none print:w-full print:border-none print:shadow-none print:m-0 print:min-h-0'>
          {isLoading ? (
            <div className='flex justify-center items-center py-20'>
              <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-primary'></div>
            </div>
          ) : !reportData ? (
            <div className='text-center py-20 text-stone-500'>
              <p>
                {t('select_filter_to_show_report') ||
                  'Silakan pilih filter untuk menampilkan laporan'}
              </p>
            </div>
          ) : (
            <>
              {/* Report Header */}
              <div className='text-center mb-12'>
                <h1 className='text-[#990000] text-3xl font-bold uppercase tracking-wide mb-2'>
                  Arus Kas (Langsung)
                </h1>
                <div className='text-stone-800 text-sm'>
                  Dari Periode{' '}
                  <span className='font-bold'>
                    {formatMonthYear(reportData.period.start_date)}
                  </span>{' '}
                  s/d{' '}
                  <span className='font-bold'>
                    {formatMonthYear(reportData.period.end_date)}
                  </span>
                </div>
              </div>

              {/* Table Header */}
              <div className='flex justify-between border-b-2 border-[#003366] mb-6 pb-2'>
                <span className='font-bold text-[#003366] text-base'>
                  Deskripsi
                </span>
                <span className='font-bold text-[#003366] text-base'>
                  Jumlah
                </span>
              </div>

              {/* Balance Warning */}
              {reportData.is_balanced === false && reportData.difference && (
                <div className='mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800'>
                  <div className='flex items-start'>
                    <div className='flex-shrink-0'>
                      <svg
                        className='h-5 w-5 text-yellow-400'
                        viewBox='0 0 20 20'
                        fill='currentColor'
                      >
                        <path
                          fillRule='evenodd'
                          d='M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z'
                          clipRule='evenodd'
                        />
                      </svg>
                    </div>
                    <div className='ml-3'>
                      <p className='text-sm font-semibold'>
                        Perhatian: Laporan Tidak Balanced
                      </p>
                      <p className='text-xs mt-1'>
                        Selisih: {formatCurrency(reportData.difference)} -
                        Silakan periksa transaksi kas Anda.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Report Body */}
              <div className='space-y-4'>
                {/* Operating Activities */}
                <div className='mb-6'>
                  <p className='font-bold uppercase mb-2 text-stone-900'>
                    AKTIVITAS OPERASI
                  </p>

                  <div className='mb-2'>
                    <p className='font-semibold text-stone-900 pl-2 uppercase'>
                      Penerimaan
                    </p>
                    {renderRow(
                      'Penerimaan Kas dari Pelanggan',
                      reportData.operating_activities?.cash_inflows
                        ?.cash_from_sales,
                    )}
                    {renderRow(
                      'Pendapatan Operasi Lainnya',
                      reportData.operating_activities?.cash_inflows
                        ?.other_operating_income,
                    )}
                    <div className='flex justify-between border-t border-stone-900 pt-1 mt-1'>
                      <span className='font-semibold text-stone-900 pl-4'>
                        Total Penerimaan
                      </span>
                      <span className='font-semibold text-stone-900 text-right min-w-[150px] tabular-nums'>
                        {formatCurrency(
                          reportData.operating_activities?.cash_inflows
                            ?.total_inflows,
                        )}
                      </span>
                    </div>
                  </div>

                  <div className='mb-2'>
                    <p className='font-semibold text-stone-900 pl-2 uppercase'>
                      Pengeluaran
                    </p>
                    {renderRow(
                      'Pembayaran Kas kepada Pemasok',
                      reportData.operating_activities?.cash_outflows
                        ?.cash_for_purchases,
                    )}
                    {renderRow(
                      'Pembayaran Kas untuk Beban Operasional',
                      reportData.operating_activities?.cash_outflows
                        ?.cash_for_expenses,
                    )}
                    <div className='flex justify-between border-t border-stone-900 pt-1 mt-1'>
                      <span className='font-semibold text-stone-900 pl-4'>
                        Total Pengeluaran
                      </span>
                      <span className='font-semibold text-stone-900 text-right min-w-[150px] tabular-nums'>
                        {formatCurrency(
                          reportData.operating_activities?.cash_outflows
                            ?.total_outflows,
                        )}
                      </span>
                    </div>
                  </div>

                  <div className='flex justify-between border-t-2 border-stone-900 pt-2 mt-4'>
                    <span className='font-bold text-stone-900 pl-2'>
                      Kas Bersih dari Aktivitas Operasi
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(
                        reportData.operating_activities
                          ?.net_cash_from_operating || 0,
                      )}
                    </span>
                  </div>
                </div>

                {/* Investing Activities */}
                <div className='mb-6'>
                  <p className='font-bold uppercase mb-2 text-stone-900'>
                    AKTIVITAS INVESTASI
                  </p>

                  {renderRow(
                    'Penerimaan dari Penjualan Aset Tetap',
                    reportData.investing_activities?.proceeds_from_asset_sales,
                  )}
                  {renderRow(
                    'Pembelian Aset Tetap',
                    reportData.investing_activities?.purchase_of_assets,
                  )}

                  <div className='flex justify-between border-t-2 border-stone-900 pt-2 mt-4'>
                    <span className='font-bold text-stone-900 pl-2'>
                      Kas Bersih dari Aktivitas Investasi
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(
                        reportData.investing_activities
                          ?.net_cash_from_investing || 0,
                      )}
                    </span>
                  </div>
                </div>

                {/* Financing Activities */}
                <div className='mb-6'>
                  <p className='font-bold uppercase mb-2 text-stone-900'>
                    AKTIVITAS PENDANAAN
                  </p>

                  {renderRow(
                    'Setoran Modal',
                    reportData.financing_activities?.proceeds_from_equity,
                  )}
                  {renderRow(
                    'Penerimaan dari Pinjaman',
                    reportData.financing_activities?.proceeds_from_loans,
                  )}
                  {renderRow(
                    'Pembayaran Pinjaman',
                    reportData.financing_activities?.repayment_of_loans,
                  )}
                  {renderRow(
                    'Pembayaran Dividen',
                    reportData.financing_activities?.dividends,
                  )}

                  <div className='flex justify-between border-t-2 border-stone-900 pt-2 mt-4'>
                    <span className='font-bold text-stone-900 pl-2'>
                      Kas Bersih dari Aktivitas Pendanaan
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(
                        reportData.financing_activities
                          ?.net_cash_from_financing || 0,
                      )}
                    </span>
                  </div>
                </div>

                {/* Net Change in Cash */}
                <div className='mb-6'>
                  <div className='flex justify-between border-t-2 border-stone-900 pt-2'>
                    <span className='font-bold uppercase text-stone-900'>
                      KENAIKAN (PENURUNAN) BERSIH KAS
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(reportData.net_cash_change || 0)}
                    </span>
                  </div>
                </div>

                {/* Cash Balance */}
                <div className='mb-6'>
                  {renderRow(
                    'Kas dan Setara Kas Awal Periode',
                    reportData.opening_cash,
                    false,
                  )}

                  <div className='flex justify-between border-t-2 border-stone-900 pt-2 mt-2'>
                    <span className='font-bold uppercase text-stone-900'>
                      KAS DAN SETARA KAS AKHIR PERIODE
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(reportData.closing_cash || 0)}
                    </span>
                  </div>

                  <div className='border-t-2 border-stone-900 mt-[-4px]'></div>
                </div>
              </div>

              {/* Report Footer */}
              <div className='border-t-2 border-stone-800 text-xs text-stone-600 font-mono mt-12 pt-4 flex justify-between items-center print:mt-8'>
                <span>ACCURATE Accounting System Report</span>
                <div className='text-right'>
                  <div>
                    Dicetak pada:{' '}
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
            </>
          )}
        </div>
      </div>

      {/* Filter Modal */}
      <ModalFilterCashFlowDirect
        open={showModal}
        onOpenChange={setShowModal}
        onApply={handleApplyFilter}
        initialParams={filterParams}
      />
    </div>
  );
};

export default ComponentCashFlowDirect;
