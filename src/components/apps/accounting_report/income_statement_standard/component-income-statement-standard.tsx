'use client';

import { format } from 'date-fns';
import { Download, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  type IncomeStatementStandardAccount,
  useGetIncomeStatementStandard,
} from '@/hooks/general_ledger/new/reports';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import {
  type IncomeStatementFilterParams,
  ModalFilterIncomeStatementStandard,
} from './_components/modal-filter-income-statement-standard';

const ComponentIncomeStatementStandard = () => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);

  // Default filter setup
  const defaultStartDate = new Date();
  defaultStartDate.setDate(1); // First day of current month

  const [filterParams, setFilterParams] = useState<IncomeStatementFilterParams>(
    {
      startDate: defaultStartDate,
      endDate: new Date(),
      showTotalsOnly: false,
      showZeroBalance: false,
    },
  );

  const { data, isLoading, refetch } = useGetIncomeStatementStandard(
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

  const handleApplyFilter = (params: IncomeStatementFilterParams) => {
    setFilterParams(params);
    setShowModal(false);
    // Force refetch with new params
    setTimeout(() => refetch(), 100);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    // TODO: Implement Excel export
    // console.log('Export to Excel');
  };

  const handleExportPDF = () => {
    // TODO: Implement PDF export via print
    window.print();
  };

  const formatCurrency = (value: string | number) => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  };

  const formatRangeDate = (date: Date) => {
    return format(date, 'd MMM yyyy');
  };

  const shouldShowAccount = (
    _account: IncomeStatementStandardAccount,
  ): boolean => {
    // Filter: Tampilkan Total Saja
    if (filterParams.showTotalsOnly) return false;

    // Backend already filters zero balance at repository level
    // No need to check showZeroBalance here
    return true;
  };

  const renderAccountRow = (
    account: IncomeStatementStandardAccount,
    index: number,
  ) => {
    if (!shouldShowAccount(account)) return null;

    return (
      <div
        key={index}
        className='flex justify-between py-1 text-stone-900 leading-tight'
      >
        <span className='pl-4'>
          {account.account_no} - {account.account_name}
        </span>
        <span className='text-right min-w-[150px] tabular-nums'>
          {formatCurrency(account.amount)}
        </span>
      </div>
    );
  };

  const renderSection = (
    title: string,
    accounts: IncomeStatementStandardAccount[],
    subtotal: string | number,
    subtotalLabel: string,
  ) => {
    // Filter: Tampilkan Total Saja
    if (filterParams.showTotalsOnly) {
      return (
        <div className='mb-4' key={`${title}-total`}>
          <div className='flex justify-between border-t border-stone-900 pt-2 pb-1'>
            <span className='font-bold text-stone-900 uppercase'>{title}</span>
            <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
              {formatCurrency(subtotal)}
            </span>
          </div>
        </div>
      );
    }

    // Tampilkan Detail + Subtotal
    // Backend already filters zero balance at repository level, no need to filter here
    const filteredAccounts = accounts || [];

    return (
      <div className='mb-6' key={`${title}-detail`}>
        <p className='font-bold uppercase mb-2 text-stone-900'>{title}</p>
        <div className='mb-1'>
          {filteredAccounts.map((account, idx) =>
            renderAccountRow(account, idx),
          )}
        </div>
        <div className='flex justify-between border-t border-stone-900 pt-1'>
          <span className='font-bold text-stone-900'>{subtotalLabel}</span>
          <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
            {formatCurrency(subtotal)}
          </span>
        </div>
      </div>
    );
  };

  if (showModal) {
    return (
      <ModalFilterIncomeStatementStandard
        open={showModal}
        onOpenChange={setShowModal}
        onApply={handleApplyFilter}
        initialParams={filterParams}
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
              <DropdownMenuItem onClick={handleExportPDF}>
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
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            {t('refresh') || 'Refresh'}
          </Button>
        </div>
      </div>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 md:p-12 min-h-[29.7cm] mx-auto max-w-[21cm] print:max-w-none print:w-full print:border-none print:shadow-none print:m-0 print:min-h-0'>
        {isLoading ? (
          <div className='text-center py-20 text-stone-500'>
            {t('loading_data') || 'Sedang memuat data...'}
          </div>
        ) : !reportData ? (
          <div className='text-center py-20 text-stone-500'>
            <p className='text-lg font-medium'>
              {t('no_data_available') || 'Tidak ada data tersedia'}
            </p>
            <p className='text-sm mt-2'>
              {t('try_changing_filter') ||
                'Coba ubah parameter filter untuk melihat data'}
            </p>
          </div>
        ) : (
          <>
            {/* Report Header */}
            <div className='text-center mb-12'>
              <h1 className='text-[#990000] text-3xl font-bold uppercase tracking-wide mb-2'>
                Laba/Rugi (Standar)
              </h1>
              <div className='text-stone-800 text-sm'>
                Dari{' '}
                <span className='font-bold'>
                  {formatRangeDate(new Date(reportData.period.start_date))}
                </span>{' '}
                s/d{' '}
                <span className='font-bold'>
                  {formatRangeDate(new Date(reportData.period.end_date))}
                </span>
              </div>
            </div>

            {/* Table Header */}
            <div className='flex justify-between border-b-2 border-[#003366] mb-6 pb-2'>
              <span className='font-bold text-[#003366] text-base'>
                Deskripsi
              </span>
              <span className='font-bold text-[#003366] text-base'>
                {formatRangeDate(new Date(reportData.period.start_date))} -{' '}
                {formatRangeDate(new Date(reportData.period.end_date))}
              </span>
            </div>

            {/* Report Body */}
            <div
              className='space-y-6'
              key={`report-${filterParams.showTotalsOnly}-${filterParams.startDate?.getTime()}-${filterParams.endDate?.getTime()}`}
            >
              {/* Revenue Section */}
              {renderSection(
                'PENDAPATAN',
                reportData.revenue?.items || [],
                reportData.revenue?.total || 0,
                'Jumlah Pendapatan',
              )}

              {/* Cost of Goods Sold Section */}
              {renderSection(
                'BEBAN POKOK PENJUALAN',
                reportData.cogs?.items || [],
                reportData.cogs?.total || 0,
                'Jumlah Beban Pokok Penjualan',
              )}

              {/* Gross Profit */}
              <div className='flex justify-between border-t border-stone-900 mb-6 pt-2'>
                <span className='font-bold uppercase text-stone-900'>
                  LABA KOTOR
                </span>
                <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                  {formatCurrency(reportData.gross_profit)}
                </span>
              </div>

              {/* Operating Expenses Section */}
              {renderSection(
                'BEBAN OPERASIONAL',
                reportData.operating_expenses?.items || [],
                reportData.operating_expenses?.total || 0,
                'Jumlah Beban Operasional',
              )}

              {/* Operating Income */}
              <div className='flex justify-between border-t border-stone-900 mb-6 pt-2'>
                <span className='font-bold uppercase text-stone-900'>
                  LABA OPERASIONAL
                </span>
                <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                  {formatCurrency(reportData.operating_income)}
                </span>
              </div>

              {/* Other Income Section */}
              {renderSection(
                'PENDAPATAN LAIN-LAIN',
                reportData.other_income?.items || [],
                reportData.other_income?.total || 0,
                'Jumlah Pendapatan Lain-Lain',
              )}

              {/* Other Expense Section */}
              {renderSection(
                'BEBAN LAIN-LAIN',
                reportData.other_expense?.items || [],
                reportData.other_expense?.total || 0,
                'Jumlah Beban Lain-Lain',
              )}

              {/* Net Other Income */}
              <div className='flex justify-between border-t border-stone-900 mb-6 pt-2'>
                <span className='font-bold uppercase text-stone-900'>
                  PENDAPATAN/(BEBAN) LAIN-LAIN - BERSIH
                </span>
                <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                  {formatCurrency(reportData.net_other_income)}
                </span>
              </div>

              {/* Income Before Tax */}
              <div className='flex justify-between border-t border-b border-stone-900 py-2 mt-6'>
                <span className='font-bold uppercase text-stone-900'>
                  LABA BERSIH (Sebelum Pajak)
                </span>
                <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                  {formatCurrency(reportData.income_before_tax)}
                </span>
              </div>

              {/* Tax if any */}
              {reportData.tax_expense !== 0 && (
                <div className='flex justify-between py-1'>
                  <span className='text-stone-900 pl-4'>Beban Pajak</span>
                  <span className='text-stone-900 text-right min-w-[150px] tabular-nums'>
                    {formatCurrency(reportData.tax_expense)}
                  </span>
                </div>
              )}

              {/* Net Income */}
              <div className='flex justify-between border-t border-b-2 border-stone-900 py-2 mt-2 mb-8'>
                <span className='font-bold uppercase text-stone-900'>
                  LABA BERSIH (Setelah Pajak)
                </span>
                <span className='font-bold text-stone-900 text-right min-w-[150px] tabular-nums'>
                  {formatCurrency(reportData.net_income)}
                </span>
              </div>

              <div className='border-t-2 border-stone-900 mt-[-4px]'></div>
            </div>

            {/* Report Footer */}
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
                <div>Halaman 1</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ComponentIncomeStatementStandard;
