'use client';
import { Download, FileText, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetExpenseAccrualSummary } from '@/hooks/general_ledger/useGetExpenseAccrualSummary';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterExpenseAccrualSummary from './_components/modal-filter-expense-accrual-summary';

interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  statusFilter: string[];
  transactionNo: string;
}

interface ExpenseAccrualSummaryProps {
  onDetailClick?: (transactionNo: string) => void;
}

const ExpenseAccrualSummary: React.FC<ExpenseAccrualSummaryProps> = ({
  onDetailClick,
}) => {
  const { t } = useTranslation();
  const [showModal, setShowModal] = useState(true);

  // Default filter setup - show year to date
  const today = new Date();
  const defaultStartDate = new Date(today.getFullYear(), 0, 1); // First day of current year

  const [filters, setFilters] = useState<FilterParams>({
    startDate: defaultStartDate,
    endDate: today,
    statusFilter: ['Sedang diproses', 'Sebagian dibayar', 'Terbayar'],
    transactionNo: '',
  });

  // Use the hook for data fetching
  const { data: reportData } = useGetExpenseAccrualSummary({
    startDate: filters.startDate || undefined,
    endDate: filters.endDate || undefined,
    statusFilter:
      filters.statusFilter.length > 0 ? filters.statusFilter : undefined,
    transactionNo: filters.transactionNo,
  });

  const handleFilterApply = (newFilters: FilterParams) => {
    setFilters(newFilters);
    setShowModal(false);
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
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
    if (!reportData) return;

    // Generate CSV content
    const headers = [
      'No Beban #',
      'Tanggal',
      'Jatuh Tempo',
      'Total',
      'Dibayar',
      'Status',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    reportData.summaryData.forEach(item => {
      const row = [
        `"${item.transactionNo}"`,
        `"${formatDate(item.transDate)}"`,
        `"${formatDate(item.dueDate)}"`,
        item.totalAmount,
        item.paidAmount,
        `"${item.status}"`,
      ];
      rows.push(row.join(','));
    });

    // Add grand total
    rows.push('');
    rows.push(
      [
        '"TOTAL"',
        '',
        '',
        reportData.grandTotal.totalAmount,
        reportData.grandTotal.totalPaid,
        '',
      ].join(','),
    );

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Expense_Accrual_Summary_${filters.startDate?.toISOString().split('T')[0]}_${filters.endDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterExpenseAccrualSummary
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
        `}
      </style>

      {/* Report Paper Container */}
      <div className='bg-white text-stone-900 shadow-sm border border-stone-200 p-8 md:p-12 min-h-[21cm] mx-auto max-w-[29.7cm] print:max-w-none print:w-full print:border-none print:shadow-none print:m-0 print:min-h-0 overflow-x-auto'>
        {/* Report Header */}
        <div className='text-center mb-8'>
          <h1 className='text-[#990000] text-3xl font-bold mb-2'>
            {t('expense_accrual_summary') || 'Ringkasan Pencatatan Beban'}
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
        {reportData && reportData.summaryData.length > 0 ? (
          <div className='min-w-[800px]'>
            {/* Table Header */}
            <div className='grid grid-cols-[2fr_1.5fr_1.5fr_1.5fr_1.5fr_1.5fr] gap-4 pb-2 border-b-2 border-[#003366] mb-4 text-[#003366] font-bold text-sm'>
              <div className='pl-2'>No Beban #</div>
              <div>Tanggal</div>
              <div>Jatuh Tempo</div>
              <div className='text-right'>Total</div>
              <div className='text-right'>Dibayar</div>
              <div>Status</div>
            </div>

            {/* Table Rows */}
            <div className='space-y-1'>
              {reportData.summaryData.map((item, index) => (
                <div
                  key={index}
                  className='grid grid-cols-[2fr_1.5fr_1.5fr_1.5fr_1.5fr_1.5fr] gap-4 text-xs hover:bg-stone-50 py-1'
                >
                  <div className='pl-2'>
                    <button
                      onClick={() =>
                        onDetailClick && onDetailClick(item.transactionNo)
                      }
                      className='hover:text-blue-600 hover:underline text-left text-stone-700'
                    >
                      {item.transactionNo}
                    </button>
                  </div>
                  <div className='text-stone-700'>
                    {formatDate(item.transDate)}
                  </div>
                  <div className='text-stone-700'>
                    {formatDate(item.dueDate)}
                  </div>
                  <div className='text-right text-stone-700'>
                    {formatCurrency(item.totalAmount)}
                  </div>
                  <div className='text-right text-stone-700'>
                    {formatCurrency(item.paidAmount)}
                  </div>
                  <div className='text-stone-700'>{item.status}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className='text-center py-16 text-stone-500'>
            <p className='text-lg font-medium'>
              {t('no_data_available') ||
                'Tidak ada data untuk periode yang dipilih'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseAccrualSummary;
