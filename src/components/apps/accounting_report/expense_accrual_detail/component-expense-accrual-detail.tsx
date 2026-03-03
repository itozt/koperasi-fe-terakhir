'use client';
import { Download, FileText, Filter, Printer, RefreshCw } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetExpenseAccrualDetail } from '@/hooks/general_ledger/useGetExpenseAccrualDetail';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import ModalFilterExpenseAccrualDetail from './_components/modal-filter-expense-accrual-detail';

interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  statusFilter: string[];
  accountFilter: string[];
}

interface ExpenseAccrualDetailProps {
  onDetailClick?: (transactionNo: string) => void;
}

const ExpenseAccrualDetail: React.FC<ExpenseAccrualDetailProps> = ({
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
    accountFilter: [],
  });

  // Use the hook for data fetching
  const { data: reportData } = useGetExpenseAccrualDetail({
    startDate: filters.startDate || undefined,
    endDate: filters.endDate || undefined,
    statusFilter:
      filters.statusFilter.length > 0 ? filters.statusFilter : undefined,
    accountFilter:
      filters.accountFilter.length > 0 ? filters.accountFilter : undefined,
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
      'Dibayar',
      'Status',
      'Kode Perkiraan',
      'Nama Biaya',
      'Keterangan',
      'Jumlah',
    ];

    const rows: string[] = [];
    rows.push(headers.join(','));

    reportData.expenseDetails.forEach(transaction => {
      transaction.items.forEach((item, index) => {
        const row = [
          index === 0 ? `"${transaction.transactionNo}"` : '""',
          index === 0 ? `"${formatDate(transaction.transDate)}"` : '""',
          index === 0 ? `"${formatDate(transaction.dueDate)}"` : '""',
          index === 0 ? transaction.paidAmount : '""',
          index === 0 ? `"${transaction.status}"` : '""',
          `"${item.accountCode}"`,
          `"${item.accountName}"`,
          `"${item.memo}"`,
          item.amount,
        ];
        rows.push(row.join(','));
      });
      // Add subtotal row
      rows.push(
        ['', '', '', '', '', '', '"TOTAL"', '', transaction.totalAmount].join(
          ',',
        ),
      );
      rows.push(''); // Empty row between transactions
    });

    const csvContent = rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `Expense_Accrual_Detail_${filters.startDate?.toISOString().split('T')[0]}_${filters.endDate?.toISOString().split('T')[0]}.csv`,
    );
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (showModal) {
    return (
      <ModalFilterExpenseAccrualDetail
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
            {t('expense_accrual_detail') || 'Rincian Pencatatan Beban'}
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
        {reportData && reportData.expenseDetails.length > 0 ? (
          <div className='space-y-6 min-w-[800px]'>
            {/* Transaction Blocks */}
            {reportData.expenseDetails.map((transaction, txIndex) => (
              <div key={txIndex} className='space-y-2'>
                {/* Transaction Header - Clean 2-column Format */}
                <div className='grid grid-cols-2 gap-x-12 text-sm mb-3'>
                  {/* Left Column */}
                  <div className='space-y-1'>
                    <div className='flex'>
                      <span className='font-semibold text-stone-700 w-24'>
                        No Beban #
                      </span>
                      <span className='font-semibold text-stone-700 mx-2'>
                        :
                      </span>
                      <button
                        onClick={() =>
                          onDetailClick &&
                          onDetailClick(transaction.transactionNo)
                        }
                        className='hover:text-blue-600 hover:underline text-left text-stone-900'
                      >
                        {transaction.transactionNo}
                      </button>
                    </div>
                    <div className='flex'>
                      <span className='font-semibold text-stone-700 w-24'>
                        {formatCurrency(transaction.paidAmount)}
                      </span>
                      <span className='font-semibold text-stone-700 mx-2'>
                        :
                      </span>
                      <span className='text-stone-900'>Terbayar</span>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className='space-y-1'>
                    <div className='flex'>
                      <span className='font-semibold text-stone-700 w-24'>
                        Dibayar
                      </span>
                      <span className='font-semibold text-stone-700 mx-2'>
                        :
                      </span>
                      <span className='text-stone-900'>
                        {formatCurrency(transaction.paidAmount)}
                      </span>
                    </div>
                    <div className='flex'>
                      <span className='font-semibold text-stone-700 w-24'>
                        Status
                      </span>
                      <span className='font-semibold text-stone-700 mx-2'>
                        :
                      </span>
                      <span className='text-stone-900'>
                        {transaction.status}
                      </span>
                    </div>
                  </div>

                  {/* Second Row - Left */}
                  <div className='flex'>
                    <span className='font-semibold text-stone-700 w-24'>
                      Tanggal
                    </span>
                    <span className='font-semibold text-stone-700 mx-2'>:</span>
                    <span className='text-stone-900'>
                      {formatDate(transaction.transDate)}
                    </span>
                  </div>

                  {/* Second Row - Right */}
                  <div className='flex'>
                    <span className='font-semibold text-stone-700 w-24'>
                      Jatuh Tempo
                    </span>
                    <span className='font-semibold text-stone-700 mx-2'>:</span>
                    <span className='text-stone-900'>
                      {formatDate(transaction.dueDate)}
                    </span>
                  </div>
                </div>

                {/* Items Table */}
                <div>
                  {/* Table Header */}
                  <div className='grid grid-cols-[1.5fr_3fr_2fr] gap-4 pb-2 border-b-2 border-[#003366] mb-2 text-[#003366] font-bold text-sm'>
                    <div className='pl-2'>Kode Perkiraan</div>
                    <div>Nama Biaya</div>
                    <div className='text-right'>Jumlah</div>
                  </div>

                  {/* Table Rows */}
                  <div className='space-y-1'>
                    {transaction.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className='grid grid-cols-[1.5fr_3fr_2fr] gap-4 text-xs hover:bg-stone-50 py-0.5'
                      >
                        <div className='pl-2 text-stone-700'>
                          {item.accountCode}
                        </div>
                        <div className='text-stone-700'>{item.accountName}</div>
                        <div className='text-right text-stone-700'>
                          {formatCurrency(item.amount)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal */}
                  <div className='grid grid-cols-[1.5fr_3fr_2fr] gap-4 mt-2 pt-1 border-t border-stone-300'>
                    <div className='col-span-2'></div>
                    <div className='text-right font-bold text-stone-900 border-b-2 border-double border-stone-400 pb-1'>
                      {formatCurrency(transaction.totalAmount)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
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

export default ExpenseAccrualDetail;
