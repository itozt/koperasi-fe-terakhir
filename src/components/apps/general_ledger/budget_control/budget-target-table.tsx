'use client';

import {
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  Trash,
} from 'lucide-react';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useExportBudget } from '@/hooks/general_ledger/budget_control/useExportBudget';
import type {
  AccountBudgetTarget,
  AccountBudgetTargetDetail,
} from '@/hooks/general_ledger/new/account_budget/types';

import type { DataTableColumn } from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { ExportMenu } from '@/components/commons/export-menu';
import { FilterToggle } from '@/components/commons/filter-toggle';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import {
  formatPeriod,
  getMonthOptions,
  getYearOptions,
} from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetTargetTableProps {
  data: AccountBudgetTarget[];
  isLoading: boolean;
  onOpenCreate: () => void;
  onOpenEdit: (item: AccountBudgetTarget) => void;
  onOpenDetail: (item: AccountBudgetTarget) => void;
  onDelete: (item: AccountBudgetTarget, hard?: boolean) => void;
  onRestore: (item: AccountBudgetTarget) => void;
  filterMode: 'active' | 'all' | 'deleted';
  onFilterModeChange: (mode: 'active' | 'all' | 'deleted') => void;
  budgetYear?: number;
  onBudgetYearChange: (value: number | undefined) => void;
  budgetMonth?: number;
  onBudgetMonthChange: (value: number | undefined) => void;
  serverPage: number;
  serverPageSize: number;
  serverTotalRecords: number;
  onServerPageChange: (page: number) => void;
  onServerPageSizeChange: (pageSize: number) => void;
  onServerSearch: (query: string) => void;
  onServerSortChange: (field: string, direction: 'asc' | 'desc') => void;
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(
  onOpenEdit: (item: AccountBudgetTarget) => void,
  onOpenDetail: (item: AccountBudgetTarget) => void,
  onDelete: (item: AccountBudgetTarget, hard?: boolean) => void,
  onRestore: (item: AccountBudgetTarget) => void,
): DataTableColumn<AccountBudgetTarget>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'budget_year',
        title: t('period'),
        sortable: true,
        width: '160px',
        render: row => (
          <div className='text-sm font-semibold text-blue-700 dark:text-blue-400'>
            {formatPeriod(row.budget_year, row.budget_month)}
          </div>
        ),
      },
      {
        accessor: 'analyst_name',
        title: t('analyst'),
        sortable: true,
        width: '200px',
        render: row => (
          <div className='text-sm font-medium text-stone-800 dark:text-stone-200'>
            {row.analyst_name || (
              <span className='italic text-stone-400'>-</span>
            )}
          </div>
        ),
      },
      {
        accessor: 'details',
        title: t('accounts_count'),
        sortable: false,
        width: '140px',
        render: row => (
          <div className='text-center text-sm font-bold text-indigo-700 dark:text-indigo-400'>
            {row.details?.length || 0} {t('accounts')}
          </div>
        ),
      },
      {
        accessor: 'total_budget', // Changed from id to avoid duplicate key error
        title: t('total_budget'),
        sortable: false,
        align: 'right',
        width: '180px',
        render: row => {
          // Calculate total from details. Use any because details items might come as strings from API, usually need parsing but helper handles number/string
          const total =
            row.details?.reduce(
              (sum: number, d: AccountBudgetTargetDetail) =>
                sum + Number(d.amount_period || 0),
              0,
            ) || 0;
          return (
            <div className='text-base font-bold text-orange-600 dark:text-orange-400'>
              {formatNumberDisplay(total)}
            </div>
          );
        },
      },
      {
        accessor: 'notes',
        title: t('notes'),
        sortable: false,
        render: row => (
          <div className='max-w-xs truncate text-sm font-medium text-stone-700 dark:text-stone-300'>
            {row.notes || (
              <span className='italic text-stone-400'>{t('no_notes')}</span>
            )}
          </div>
        ),
      },
      {
        accessor: 'actions', // Virtual accessor
        title: t('action'),
        sortable: false,
        sticky: 'right',
        render: row => (
          <ActionMenu
            row={row}
            onOpenEdit={onOpenEdit}
            onOpenDetail={onOpenDetail}
            onDelete={onDelete}
            onRestore={onRestore}
          />
        ),
      },
    ],
    [t, onOpenEdit, onOpenDetail, onDelete, onRestore],
  );
}

// ============================================================================
// ACTION MENU COMPONENT
// ============================================================================

interface ActionMenuProps {
  row: AccountBudgetTarget;
  onOpenEdit: (item: AccountBudgetTarget) => void;
  onOpenDetail: (item: AccountBudgetTarget) => void;
  onDelete: (item: AccountBudgetTarget, hard?: boolean) => void;
  onRestore: (item: AccountBudgetTarget) => void;
}

function ActionMenu({
  row,
  onOpenEdit,
  onOpenDetail,
  onDelete,
  onRestore,
}: ActionMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <MoreHorizontal className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* View Details */}
        <DropdownMenuItem onClick={() => onOpenDetail(row)}>
          <Eye className='mr-2 h-4 w-4' />
          {t('view_details')}
        </DropdownMenuItem>

        {/* Print Budget */}
        <DropdownMenuItem
          onClick={() =>
            window.open(
              `/print/general_ledger/budget_control/${row.id}`,
              '_blank',
            )
          }
        >
          <Printer className='mr-2 h-4 w-4' />
          {t('print_budget')}
        </DropdownMenuItem>

        {!(row.deleted_at || row.is_deleted) && (
          <>
            {/* Edit */}
            <DropdownMenuItem onClick={() => onOpenEdit(row)}>
              <Edit className='mr-2 h-4 w-4' />
              {t('edit')}
            </DropdownMenuItem>

            {/* Soft Delete */}
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(row, false)}
                className='text-red-600 dark:text-red-400'
              >
                <Trash className='mr-2 h-4 w-4' />
                {t('soft_delete')}
              </DropdownMenuItem>
            </>
          </>
        )}

        {(row.deleted_at || row.is_deleted) && (
          <>
            {/* Restore */}
            <DropdownMenuItem
              onClick={() => onRestore(row)}
              className='text-green-600 dark:text-green-400'
            >
              <RotateCcw className='mr-2 h-4 w-4' />
              {t('restore')}
            </DropdownMenuItem>

            {/* Hard Delete */}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(row, true)}
              className='text-red-700 dark:text-red-500'
            >
              <ShieldAlert className='mr-2 h-4 w-4' />
              {t('hard_delete')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// FILTER COMPONENT
// ============================================================================

interface PeriodFilterProps {
  budgetYear?: number;
  budgetMonth?: number;
  onYearChange: (value: number | undefined) => void;
  onMonthChange: (value: number | undefined) => void;
}

function PeriodFilter({
  budgetYear,
  budgetMonth,
  onYearChange,
  onMonthChange,
}: PeriodFilterProps) {
  const { t } = useTranslation();
  const yearOptions = getYearOptions(2020, 10);
  const monthOptions = getMonthOptions();

  return (
    <div className='flex items-center gap-2'>
      <Select
        value={budgetYear ? String(budgetYear) : 'all'}
        onValueChange={val =>
          onYearChange(val === 'all' ? undefined : Number(val))
        }
      >
        <SelectTrigger className='h-9 w-[120px] text-xs border-stone-300 text-stone-700 focus:ring-stone-400 dark:border-stone-700 dark:text-stone-200'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='all'>{t('all_years')}</SelectItem>
          {yearOptions.map(opt => (
            <SelectItem key={opt.value} value={String(opt.value)}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={budgetMonth ? String(budgetMonth) : 'all'}
        onValueChange={val =>
          onMonthChange(val === 'all' ? undefined : Number(val))
        }
      >
        <SelectTrigger className='h-9 w-[140px] text-xs border-stone-300 text-stone-700 focus:ring-stone-400 dark:border-stone-700 dark:text-stone-200'>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value='all'>{t('all_months')}</SelectItem>
          {monthOptions.map(opt => (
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

const BudgetTargetTable: React.FC<BudgetTargetTableProps> = ({
  data,
  isLoading,
  onOpenCreate,
  onOpenEdit,
  onOpenDetail,
  onDelete,
  onRestore,
  filterMode,
  onFilterModeChange,
  budgetYear,
  onBudgetYearChange,
  budgetMonth,
  onBudgetMonthChange,
  serverPage,
  serverPageSize,
  serverTotalRecords,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSearch,
  onServerSortChange,
}) => {
  const { t } = useTranslation();

  const columns = useColumns(onOpenEdit, onOpenDetail, onDelete, onRestore);

  const { exportToCSV } = useExportBudget();

  const handleExportCSV = useCallback(() => {
    exportToCSV(data, `budget-target-${budgetYear}-${budgetMonth}`);
  }, [exportToCSV, data, budgetYear, budgetMonth]);

  const toolbarLeft = useCallback(
    () => (
      <div className='flex flex-wrap items-center gap-2'>
        {/* Filter Toggle */}
        <FilterToggle
          filterMode={filterMode}
          onChange={val =>
            onFilterModeChange(val as 'active' | 'all' | 'deleted')
          }
          options={['active', 'deleted', 'all']}
        />

        {/* Period Filter */}
        <PeriodFilter
          budgetYear={budgetYear}
          budgetMonth={budgetMonth}
          onYearChange={onBudgetYearChange}
          onMonthChange={onBudgetMonthChange}
        />

        {/* Export Menu */}
        <ExportMenu
          onExportCSV={handleExportCSV}
          printUrl={`/print/general_ledger/budget_control?year=${budgetYear || ''}&month=${budgetMonth || ''}`}
        />

        {/* Create Button */}
        <Button
          onClick={onOpenCreate}
          size='sm'
          className='h-9 bg-gradient-to-r from-orange-600 to-orange-700 text-white text-xs font-semibold shadow-md hover:from-orange-700 hover:to-orange-800'
        >
          <Plus className='mr-2 h-4 w-4' />
          {t('create')}
        </Button>
      </div>
    ),
    [
      filterMode,
      onFilterModeChange,
      budgetYear,
      budgetMonth,
      onBudgetYearChange,
      onBudgetMonthChange,
      handleExportCSV,
      onOpenCreate,
      t,
    ],
  );

  return (
    <RenderDataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      serverPage={serverPage}
      serverPageSize={serverPageSize}
      serverTotalRecords={serverTotalRecords}
      onServerPageChange={onServerPageChange}
      onServerPageSizeChange={onServerPageSizeChange}
      onServerSortChange={onServerSortChange}
      onServerSearch={onServerSearch}
      searchPlaceholder={t('search_by_analyst_or_notes')}
      toolbarButtons={[]}
      leftSection={toolbarLeft()}
      sectionOrder={['search', 'columns', 'leftSection']}
      emptyStateContent={
        <div className='text-center py-8 text-stone-500'>
          {t('no_budget_targets_found')}
        </div>
      }
    />
  );
};

export default BudgetTargetTable;
