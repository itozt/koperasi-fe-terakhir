'use client';

import { format } from 'date-fns';
import { Download, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type BalanceSheetLine,
  type BalanceSheetSection,
  useGetBalanceSheetStandard,
} from '@/hooks/general_ledger/new/reports';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  type BalanceSheetFilterParams,
  ModalFilterBalanceSheetStandard,
} from './_components/modal-filter-balance-sheet-standard';

const ComponentBalanceSheetStandard = () => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);
  const [filterParams, setFilterParams] = useState<BalanceSheetFilterParams>({
    asOfDate: null,
    showZeroBalance: false,
    showTotalsOnly: false,
  });

  const { data, isLoading, refetch } = useGetBalanceSheetStandard(
    {
      as_of_date: filterParams.asOfDate
        ? format(filterParams.asOfDate, 'yyyy-MM-dd')
        : '',
      branch_id: filterParams.branchId,
    },
    !!filterParams.asOfDate,
  );

  const reportData = data?.data;

  const handleApplyFilter = (params: BalanceSheetFilterParams) => {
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

  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (date: Date) => {
    return format(date, 'd MMM yyyy');
  };

  const formatRangeDate = (date: Date) => {
    return format(date, 'd MMMM yyyy');
  };

  const shouldShowLine = (line: BalanceSheetLine): boolean => {
    const amount =
      typeof line.amount === 'string' ? parseFloat(line.amount) : line.amount;

    // Filter zero balance if enabled
    if (!filterParams.showZeroBalance && amount === 0) return false;

    return true;
  };

  const renderLine = (line: BalanceSheetLine, index: number) => {
    if (!shouldShowLine(line)) return null;

    return (
      <div
        key={index}
        className='flex justify-between py-1 text-stone-900 leading-tight'
      >
        <span className='pl-4'>{line.account_name}</span>
        <span className='text-right min-w-[150px] tabular-nums'>
          {formatCurrency(line.amount)}
        </span>
      </div>
    );
  };

  const renderSection = (
    title: string,
    section: BalanceSheetSection | undefined,
    showTotal: boolean = true,
  ) => {
    if (!section) return null;

    if (filterParams.showTotalsOnly) {
      if (!showTotal) return null;
      return (
        <div className='mb-2'>
          <div className='flex justify-between py-1'>
            <span className='font-semibold text-stone-900 pl-4'>{title}</span>
            <span className='font-semibold text-stone-900 text-right min-w-[150px] tabular-nums'>
              {formatCurrency(section.total || 0)}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className='mb-2'>
        <p className='font-semibold text-stone-900 pl-2'>{title}</p>
        <div className='mb-1'>
          {section.items?.map((line, idx) => renderLine(line, idx))}
        </div>
        {showTotal && (
          <div className='flex justify-between border-t border-stone-900 pt-1 mt-1'>
            <span className='font-semibold text-stone-900 pl-4'>
              Jumlah {title}
            </span>
            <span className='font-semibold text-stone-900 text-right min-w-[150px] tabular-nums'>
              {formatCurrency(section.total || 0)}
            </span>
          </div>
        )}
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
                  Neraca (Standar)
                </h1>
                <div className='text-stone-800 text-sm'>
                  Per{' '}
                  <span className='font-bold'>
                    {formatRangeDate(new Date(reportData.as_of_date))}
                  </span>
                </div>
                <div className='flex justify-end text-xs text-stone-600 italic mt-2'>
                  <span>Mata Uang : Indonesian Rupiah</span>
                </div>
              </div>

              {/* Table Header */}
              <div className='flex justify-between border-b-2 border-[#003366] mb-6 pb-2'>
                <span className='font-bold text-[#003366] text-base'>
                  Deskripsi
                </span>
                <span className='font-bold text-[#003366] text-base'>
                  {formatDate(new Date(reportData.as_of_date))}
                </span>
              </div>

              {/* Balance Warning */}
              {reportData.is_balanced === false && reportData.difference && (
                <div className='mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-900'>
                  <div className='flex items-start'>
                    <div className='flex-shrink-0'>
                      <svg
                        className='h-5 w-5 text-red-500'
                        viewBox='0 0 20 20'
                        fill='currentColor'
                      >
                        <path
                          fillRule='evenodd'
                          d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
                          clipRule='evenodd'
                        />
                      </svg>
                    </div>
                    <div className='ml-3'>
                      <p className='text-sm font-bold'>
                        🚨 PERHATIAN: Neraca Tidak Balance!
                      </p>
                      <p className='text-xs mt-1'>
                        Selisih: {formatCurrency(reportData.difference)}
                      </p>
                      <p className='text-xs mt-1'>
                        Total Aset:{' '}
                        {formatCurrency(reportData.total_assets || 0)}
                      </p>
                      <p className='text-xs'>
                        Total Liabilitas + Ekuitas:{' '}
                        {formatCurrency(
                          reportData.total_liabilities_and_equity || 0,
                        )}
                      </p>
                      <p className='text-xs mt-2 font-semibold'>
                        ⚠️ Ada masalah serius dengan data Anda. Silakan periksa
                        jurnal dan hubungi tim IT.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Anomaly Detection - Negative Assets Warning */}
              {reportData.assets?.fixed_assets?.total &&
                parseFloat(String(reportData.assets.fixed_assets.total)) <
                  0 && (
                  <div className='mb-4 p-3 bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800'>
                    <p className='text-xs font-semibold'>
                      ⚠️ Anomali Terdeteksi: Aset Tetap Bernilai Negatif (
                      {formatCurrency(reportData.assets.fixed_assets.total)})
                    </p>
                    <p className='text-xs mt-1'>
                      Kemungkinan ada jurnal penghapusan/penjualan aset yang
                      salah. Periksa transaksi tipe FIXED_ASSET.
                    </p>
                  </div>
                )}

              {/* Report Body */}
              <div
                className='space-y-4'
                key={`balance-sheet-${filterParams.showZeroBalance}`}
              >
                {/* ASSETS */}
                <div className='mb-6'>
                  <p className='font-bold uppercase mb-2 text-stone-900'>
                    ASET
                  </p>

                  {/* Current Assets */}
                  <div className='mb-4'>
                    <p className='font-semibold text-stone-900 mb-1'>
                      Aset Lancar
                    </p>
                    {renderSection(
                      'Kas dan Setara Kas',
                      reportData.assets?.cash_and_bank,
                      false,
                    )}
                    {renderSection(
                      'Piutang',
                      reportData.assets?.accounts_receivable,
                      false,
                    )}
                    {renderSection(
                      'Persediaan',
                      reportData.assets?.inventory,
                      false,
                    )}
                    {renderSection(
                      'Aset Lancar Lainnya',
                      reportData.assets?.other_current_assets,
                      false,
                    )}

                    <div className='flex justify-between border-t border-stone-900 pt-1 mt-2'>
                      <span className='font-bold text-stone-900 pl-2'>
                        Jumlah Aset Lancar
                      </span>
                      <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                        {formatCurrency(
                          reportData.assets?.total_current_assets || 0,
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Fixed Assets */}
                  <div className='mb-4'>
                    <p className='font-semibold text-stone-900 mb-1'>
                      Aset Tetap
                    </p>
                    {renderSection(
                      'Aset Tetap',
                      reportData.assets?.fixed_assets,
                      false,
                    )}
                    {renderSection(
                      'Akumulasi Penyusutan',
                      reportData.assets?.accumulated_depreciation,
                      false,
                    )}

                    <div className='flex justify-between border-t border-stone-900 pt-1 mt-2'>
                      <span className='font-bold text-stone-900 pl-2'>
                        Aset Tetap Bersih
                      </span>
                      <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                        {formatCurrency(
                          reportData.assets?.net_fixed_assets || 0,
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Other Assets */}
                  {renderSection(
                    'Aset Lainnya',
                    reportData.assets?.other_assets,
                    false,
                  )}

                  {/* Total Assets */}
                  <div className='flex justify-between border-t-2 border-stone-900 pt-2 mt-4'>
                    <span className='font-bold uppercase text-stone-900'>
                      JUMLAH ASET
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(reportData.assets?.total_assets || 0)}
                    </span>
                  </div>
                </div>

                {/* LIABILITIES */}
                <div className='mb-6'>
                  <p className='font-bold uppercase mb-2 text-stone-900'>
                    LIABILITAS
                  </p>

                  {/* Current Liabilities */}
                  <div className='mb-4'>
                    <p className='font-semibold text-stone-900 mb-1'>
                      Liabilitas Lancar
                    </p>
                    {renderSection(
                      'Hutang',
                      reportData.liabilities?.accounts_payable,
                      false,
                    )}
                    {renderSection(
                      'Liabilitas Lancar Lainnya',
                      reportData.liabilities?.other_current_liabilities,
                      false,
                    )}

                    <div className='flex justify-between border-t border-stone-900 pt-1 mt-2'>
                      <span className='font-bold text-stone-900 pl-2'>
                        Jumlah Liabilitas Lancar
                      </span>
                      <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                        {formatCurrency(
                          reportData.liabilities?.total_current_liabilities ||
                            0,
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Long Term Liabilities */}
                  {renderSection(
                    'Liabilitas Jangka Panjang',
                    reportData.liabilities?.long_term_liabilities,
                    false,
                  )}

                  {/* Total Liabilities */}
                  <div className='flex justify-between border-t border-stone-900 pt-1 mt-2'>
                    <span className='font-bold uppercase text-stone-900'>
                      JUMLAH LIABILITAS
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(
                        reportData.liabilities?.total_liabilities || 0,
                      )}
                    </span>
                  </div>
                </div>

                {/* EQUITY */}
                <div className='mb-6'>
                  <p className='font-bold uppercase mb-2 text-stone-900'>
                    EKUITAS
                  </p>

                  {renderSection('Modal', reportData.equity?.capital, false)}

                  <div className='flex justify-between py-1'>
                    <span className='text-stone-900 pl-4'>Laba Ditahan</span>
                    <span className='text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(
                        reportData.equity?.retained_earnings || 0,
                      )}
                    </span>
                  </div>

                  <div className='flex justify-between py-1'>
                    <span className='text-stone-900 pl-4'>
                      Laba Tahun Berjalan
                    </span>
                    <span className='text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(
                        reportData.equity?.current_year_income || 0,
                      )}
                    </span>
                  </div>

                  {/* Total Equity */}
                  <div className='flex justify-between border-t border-stone-900 pt-1 mt-2'>
                    <span className='font-bold uppercase text-stone-900'>
                      JUMLAH EKUITAS
                    </span>
                    <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                      {formatCurrency(reportData.equity?.total_equity || 0)}
                    </span>
                  </div>
                </div>

                {/* Total Liabilities and Equity */}
                <div className='flex justify-between border-t-2 border-stone-900 pt-2 mt-4'>
                  <span className='font-bold uppercase text-stone-900'>
                    JUMLAH LIABILITAS DAN EKUITAS
                  </span>
                  <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                    {formatCurrency(
                      reportData.total_liabilities_and_equity || 0,
                    )}
                  </span>
                </div>

                <div className='border-t-2 border-stone-900 mt-[-4px]'></div>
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
      <ModalFilterBalanceSheetStandard
        open={showModal}
        onOpenChange={setShowModal}
        onApply={handleApplyFilter}
        initialParams={filterParams}
      />
    </div>
  );
};

export default ComponentBalanceSheetStandard;
