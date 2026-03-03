'use client';

import { AlertCircle } from 'lucide-react';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { BudgetMonitoringItem } from '@/hooks/general_ledger/new/account_budget/types';
import { useExportBudgetMonitoringCSV } from '@/hooks/general_ledger/new/account_budget/useExportBudgetMonitoringCSV';

import type { DataTableColumn } from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { ExportMenu } from '@/components/commons/export-menu';
import { FilterToggle } from '@/components/commons/filter-toggle';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import {
  getMonthOptions,
  getYearOptions,
} from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetMonitoringTableProps {
  data: BudgetMonitoringItem[];
  isLoading: boolean;
  selectedYear: number;
  selectedMonth: number;
  onYearChange: (value: number) => void;
  onMonthChange: (value: number) => void;
  filterMode: 'active' | 'all' | 'deleted' | 'non_active';
  onFilterModeChange: (
    mode: 'active' | 'all' | 'deleted' | 'non_active',
  ) => void;
  page: number;
  pageSize: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onSearch: (query: string) => void;
  onSortChange: (field: string, direction: 'asc' | 'desc') => void;
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(): DataTableColumn<BudgetMonitoringItem>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'account_code',
        title: t('account'),
        sortable: true,
        width: '240px',
        render: row => (
          <div className='space-y-1.5'>
            <div className='text-sm font-semibold text-blue-700 dark:text-blue-400'>
              {row.account?.account_no ||
                row.account_code ||
                `ID: ${row.account_id}`}
            </div>
            {(row.account?.name || row.account_name) && (
              <div className='text-xs font-medium text-stone-600 dark:text-stone-400'>
                {row.account?.name || row.account_name}
              </div>
            )}
          </div>
        ),
      },
      {
        accessor: 'amount_period',
        title: t('budget_initial'),
        sortable: true,
        align: 'right',
        width: '160px',
        render: row => (
          <div className='text-sm font-semibold text-orange-600 dark:text-orange-400'>
            {formatNumberDisplay(row.target_amount ?? row.amount_period)}
          </div>
        ),
      },
      // Note: Transfer In/Out not available in API response yet
      {
        accessor: 'adjusted_amount',
        title: t('budget_adjusted'),
        sortable: true,
        align: 'right',
        width: '180px',
        render: row => (
          <div className='text-base font-bold text-blue-600 dark:text-blue-400'>
            {formatNumberDisplay(row.adjusted_amount)}
          </div>
        ),
      },
      {
        accessor: 'used_amount',
        title: t('realization'),
        sortable: true,
        align: 'right',
        width: '160px',
        render: row => (
          <div className='text-sm font-semibold text-indigo-700 dark:text-indigo-400'>
            {formatNumberDisplay(row.used_amount)}
          </div>
        ),
      },
      {
        accessor: 'available_budget',
        title: t('remaining'),
        sortable: true,
        align: 'right',
        width: '180px',
        render: row => (
          <div className='text-base font-bold text-orange-600 dark:text-orange-400'>
            {formatNumberDisplay(row.available_budget)}
          </div>
        ),
      },
      {
        accessor: 'utilization_rate',
        title: t('usage') + ' %',
        sortable: true,
        align: 'right',
        width: '130px',
        render: row => {
          const rate = Number(row.utilization_rate);
          const statusColor =
            rate > 100
              ? 'text-red-600 dark:text-red-400'
              : rate >= 80
                ? 'text-yellow-600 dark:text-yellow-400'
                : 'text-green-600 dark:text-green-400';

          return (
            <div className={`text-base font-bold ${statusColor}`}>
              {rate.toFixed(1)}%
            </div>
          );
        },
      },
      {
        accessor: 'is_over_budget',
        title: t('status'),
        sortable: false,
        render: row => {
          const rate = Number(row.utilization_rate);
          const isExceeded = row.is_over_budget || rate > 100;
          const isWarning = !isExceeded && rate >= 80;

          if (isExceeded) {
            return (
              <Badge
                variant='destructive'
                className='flex items-center gap-1.5 px-2.5 py-0.5 border-red-400 bg-red-100 text-red-800 shadow-sm dark:border-red-900 dark:bg-red-950 dark:text-red-400'
              >
                <AlertCircle className='h-3.5 w-3.5' />
                <span className='font-bold uppercase tracking-wider text-[10px]'>
                  {t('status_exceeded')}
                </span>
              </Badge>
            );
          }

          if (isWarning) {
            return (
              <Badge
                variant='outline'
                className='flex items-center gap-1.5 px-2.5 py-0.5 border-yellow-400 bg-yellow-50 text-yellow-800 shadow-sm dark:border-yellow-900 dark:bg-yellow-950 dark:text-yellow-400'
              >
                <div className='h-1.5 w-1.5 rounded-full bg-yellow-500 animate-pulse' />
                <span className='font-bold uppercase tracking-wider text-[10px]'>
                  {t('status_warning')}
                </span>
              </Badge>
            );
          }

          return (
            <Badge
              variant='outline'
              className='flex items-center gap-1.5 px-2.5 py-0.5 border-green-400 bg-green-50 text-green-800 shadow-sm dark:border-green-900 dark:bg-green-950 dark:text-green-400'
            >
              <div className='h-1.5 w-1.5 rounded-full bg-green-500' />
              <span className='font-bold uppercase tracking-wider text-[10px]'>
                {t('status_safe')}
              </span>
            </Badge>
          );
        },
      },
    ],
    [t],
  );
}

// ============================================================================
// PERIOD FILTERS
// ============================================================================

interface PeriodFiltersProps {
  selectedYear: number;
  selectedMonth: number;
  onYearChange: (value: number) => void;
  onMonthChange: (value: number) => void;
}

function PeriodFilters({
  selectedYear,
  selectedMonth,
  onYearChange,
  onMonthChange,
}: PeriodFiltersProps) {
  const yearOptions = getYearOptions(2020, 10);
  const monthOptions = getMonthOptions();

  return (
    <div className='flex items-center gap-2'>
      <Select
        value={String(selectedYear)}
        onValueChange={val => onYearChange(Number(val))}
      >
        <SelectTrigger className='h-9 w-[120px] text-xs border-stone-300 text-stone-700 focus:ring-stone-400 dark:border-stone-700 dark:text-stone-200'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {yearOptions.map((opt: { value: number; label: string }) => (
            <SelectItem key={opt.value} value={String(opt.value)}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={String(selectedMonth)}
        onValueChange={val => onMonthChange(Number(val))}
      >
        <SelectTrigger className='h-9 w-[140px] text-xs border-stone-300 text-stone-700 focus:ring-stone-400 dark:border-stone-700 dark:text-stone-200'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {monthOptions.map((opt: { value: number; label: string }) => (
            <SelectItem key={opt.value} value={String(opt.value)}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

// ============================================================================
// MAIN TABLE COMPONENT
// ============================================================================

const BudgetMonitoringTable: React.FC<BudgetMonitoringTableProps> = ({
  data,
  isLoading,
  selectedYear,
  selectedMonth,
  onYearChange,
  onMonthChange,
  filterMode,
  onFilterModeChange,
  page,
  pageSize,
  totalRecords,
  onPageChange,
  onPageSizeChange,
  onSearch,
  onSortChange,
}) => {
  const { t } = useTranslation();

  const { refetch: downloadCSV } = useExportBudgetMonitoringCSV({
    budget_year: selectedYear,
    budget_month: selectedMonth,
  });

  const handleExportCSV = useCallback(async () => {
    try {
      const { data } = await downloadCSV();
      if (data) {
        const url = window.URL.createObjectURL(new Blob([data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute(
          'download',
          `budget-monitoring-${selectedYear}-${selectedMonth}.csv`,
        );
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch {
      // console.error('Failed to export CSV', error);
    }
  }, [downloadCSV, selectedYear, selectedMonth]);

  const columns = useColumns();

  const toolbarLeft = useCallback(
    () => (
      <div className='flex flex-wrap items-center gap-2'>
        {/* Filter Toggle */}
        <FilterToggle
          filterMode={filterMode}
          onChange={val =>
            onFilterModeChange(
              val as 'active' | 'all' | 'deleted' | 'non_active',
            )
          }
          options={['all', 'deleted']}
        />

        {/* Period Filters */}
        <PeriodFilters
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          onYearChange={onYearChange}
          onMonthChange={onMonthChange}
        />

        {/* Export Menu */}
        <ExportMenu
          onExportCSV={handleExportCSV}
          printUrl={`/print/general_ledger/budget_control/monitoring?year=${selectedYear}&month=${selectedMonth}`}
        />
      </div>
    ),
    [
      filterMode,
      onFilterModeChange,
      selectedYear,
      selectedMonth,
      onYearChange,
      onMonthChange,
      handleExportCSV,
    ],
  );

  // Custom row styling based on status
  const rowClassName = useCallback((row: BudgetMonitoringItem) => {
    const rate = Number(row.utilization_rate);
    if (rate > 100) {
      return 'bg-red-50 dark:bg-red-900/10';
    } else if (rate >= 80) {
      return 'bg-yellow-50 dark:bg-yellow-900/10';
    }
    return '';
  }, []);

  return (
    <RenderDataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      paginationMode='client'
      serverPage={page}
      serverPageSize={pageSize}
      serverTotalRecords={totalRecords}
      onServerPageChange={onPageChange}
      onServerPageSizeChange={onPageSizeChange}
      onServerSortChange={onSortChange}
      onServerSearch={onSearch}
      searchPlaceholder={t('search_by_account')}
      toolbarButtons={[]}
      leftSection={toolbarLeft()}
      sectionOrder={['search', 'columns', 'leftSection']}
      rowClassName={rowClassName}
      emptyStateContent={
        <div className='text-center py-8 text-stone-500'>
          {t('no_budget_data')}
        </div>
      }
    />
  );
};

export default BudgetMonitoringTable;
