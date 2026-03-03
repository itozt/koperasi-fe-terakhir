'use client';

import {
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash,
} from 'lucide-react';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useExportBudget } from '@/hooks/general_ledger/budget_control/useExportBudget';
import type { AccountBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/types';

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
import { getYearOptions } from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetTransferTableProps {
  data: AccountBudgetTransfer[];
  isLoading: boolean;
  selectedItems: AccountBudgetTransfer[];
  onSelectionChange: (items: AccountBudgetTransfer[]) => void;
  onOpenCreate: () => void;
  onOpenEdit: (item: AccountBudgetTransfer) => void;
  onOpenDetail: (item: AccountBudgetTransfer) => void;
  onDelete: (item: AccountBudgetTransfer, hard?: boolean) => void;
  onRestore: (item: AccountBudgetTransfer) => void;
  onBulkDelete: () => void;
  filterMode: 'active' | 'all' | 'deleted';
  onFilterModeChange: (mode: 'active' | 'all' | 'deleted') => void;
  transferYear?: number;
  onTransferYearChange: (value: number | undefined) => void;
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
  onOpenEdit: (item: AccountBudgetTransfer) => void,
  onOpenDetail: (item: AccountBudgetTransfer) => void,
  onDelete: (item: AccountBudgetTransfer, hard?: boolean) => void,
  onRestore: (item: AccountBudgetTransfer) => void,
): DataTableColumn<AccountBudgetTransfer>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'transaction_number',
        title: t('transfer_number'),
        sortable: true,
        width: '180px',
        render: row => (
          <div className='flex flex-col'>
            <span className='text-sm font-semibold text-blue-600 dark:text-blue-400'>
              {row.transaction_number}
            </span>
            <span className='text-xs text-stone-500'>
              {row.trans_date
                ? new Date(row.trans_date).toLocaleDateString()
                : '-'}
            </span>
          </div>
        ),
      },
      {
        accessor: 'from_account_id',
        title: t('from_account'),
        sortable: true,
        width: '200px',
        render: row => (
          <div className='flex flex-col transition-colors hover:text-stone-900 dark:hover:text-stone-100'>
            <span className='font-medium text-stone-700 dark:text-stone-300'>
              {row.from_account?.account_name || '-'}
            </span>
            <span className='text-xs text-stone-500'>
              {row.from_account?.account_code || row.from_account_id}
            </span>
          </div>
        ),
      },
      {
        accessor: 'to_account_id',
        title: t('to_account'),
        sortable: true,
        width: '200px',
        render: row => (
          <div className='flex flex-col transition-colors hover:text-stone-900 dark:hover:text-stone-100'>
            <span className='font-medium text-stone-700 dark:text-stone-300'>
              {row.to_account?.account_name || '-'}
            </span>
            <span className='text-xs text-stone-500'>
              {row.to_account?.account_code || row.to_account_id}
            </span>
          </div>
        ),
      },
      {
        accessor: 'transfer_amount', // Using decimal string from API
        title: t('amount'),
        sortable: true,
        align: 'right',
        width: '150px',
        render: row => (
          <span className='font-semibold text-stone-700 dark:text-stone-300'>
            {formatNumberDisplay(Number(row.transfer_amount))}
          </span>
        ),
      },
      {
        accessor: 'description',
        title: t('description'),
        sortable: false,
        width: '250px',
        render: row => (
          <span className='text-sm text-stone-600 dark:text-stone-400 line-clamp-2'>
            {row.description || '-'}
          </span>
        ),
      },
      {
        accessor: 'actions', // Virtual accessor
        title: t('actions'),
        width: '120px',
        render: row => (
          <div className='flex items-center gap-1'>
            <Button
              variant='ghost'
              size='icon'
              onClick={() => onOpenDetail(row)}
              title={t('view_detail')}
            >
              <Eye className='h-4 w-4 text-stone-500' />
            </Button>
            {!(row.deleted_at || row.is_deleted) && (
              <>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => onOpenEdit(row)}
                  title={t('edit')}
                >
                  <Edit className='h-4 w-4 text-orange-600' />
                </Button>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => onDelete(row, false)}
                  title={t('delete')}
                >
                  <Trash className='h-4 w-4 text-red-600' />
                </Button>
              </>
            )}
            {(row.deleted_at || row.is_deleted) && (
              <>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => onRestore(row)}
                  title={t('restore')}
                >
                  <RotateCcw className='h-4 w-4 text-green-600' />
                </Button>
                <Button
                  variant='ghost'
                  size='icon'
                  onClick={() => onDelete(row, true)}
                  title={t('hard_delete')}
                >
                  <ShieldAlert className='h-4 w-4 text-red-700' />
                </Button>
              </>
            )}
          </div>
        ),
      },
    ],
    [onOpenEdit, onOpenDetail, onDelete, onRestore, t],
  );
}

// ============================================================================
// MAIN TABLE COMPONENT
// ============================================================================

const BudgetTransferTable: React.FC<BudgetTransferTableProps> = ({
  data,
  isLoading,
  selectedItems,
  onSelectionChange,
  onOpenCreate,
  onOpenEdit,
  onOpenDetail,
  onDelete,
  onRestore,
  onBulkDelete,
  filterMode,
  onFilterModeChange,
  transferYear,
  onTransferYearChange,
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

  const selectedCount = selectedItems.length;

  // Row Selection logic
  const rowSelection = useMemo(() => {
    const selection: Record<string, boolean> = {};
    selectedItems.forEach(item => {
      selection[item.id] = true;
    });
    return selection;
  }, [selectedItems]);

  const handleRowSelectionChange = useCallback(
    (newSelected: AccountBudgetTransfer[]) => {
      onSelectionChange(newSelected);
    },
    [onSelectionChange],
  );

  const { exportToCSV } = useExportBudget();

  const handleExportCSV = useCallback(() => {
    exportToCSV(data, `budget-transfer-${transferYear}`);
  }, [exportToCSV, data, transferYear]);

  const toolbarLeft = useCallback(
    () => (
      <div className='flex flex-wrap items-center gap-2'>
        <FilterToggle
          filterMode={filterMode}
          onChange={val =>
            onFilterModeChange(val as 'active' | 'all' | 'deleted')
          }
          options={['active', 'deleted', 'all']}
        />

        <div className='flex items-center gap-2'>
          <Select
            value={transferYear ? String(transferYear) : 'all'}
            onValueChange={val =>
              onTransferYearChange(val === 'all' ? undefined : Number(val))
            }
          >
            <SelectTrigger className='h-9 w-[100px] text-xs border-stone-300 text-stone-700 focus:ring-stone-400 dark:border-stone-700 dark:text-stone-200'>
              <SelectValue placeholder={t('year')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>{t('all_years')}</SelectItem>
              {getYearOptions().map(yearOption => (
                <SelectItem
                  key={yearOption.value}
                  value={String(yearOption.value)}
                >
                  {yearOption.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ExportMenu
          onExportCSV={handleExportCSV}
          printUrl={`/print/general_ledger/budget_control/transfer?year=${transferYear || ''}`}
        />

        {selectedCount > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant='outline'
                size='sm'
                className='h-9 border-orange-200 bg-orange-50 text-xs font-medium text-orange-700 hover:bg-orange-100 hover:text-orange-800 dark:border-orange-900/30 dark:bg-orange-900/10 dark:text-orange-400 dark:hover:bg-orange-900/30 dark:hover:text-orange-300'
              >
                {t('selected_items', { count: selectedCount })}
                <MoreHorizontal className='ml-2 h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-48'>
              <DropdownMenuLabel>{t('bulk_actions')}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onBulkDelete}
                className='text-red-600 focus:text-red-600'
              >
                <Trash className='mr-2 h-4 w-4' />
                {t('delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <Button
          onClick={onOpenCreate}
          size='sm'
          className='h-9 bg-gradient-to-r from-orange-600 to-orange-700 text-xs font-semibold shadow-md hover:from-orange-700 hover:to-orange-800'
        >
          <Plus className='mr-2 h-4 w-4' />
          {t('create_transfer')}
        </Button>
      </div>
    ),
    [
      handleExportCSV,
      onOpenCreate,
      selectedCount,
      onBulkDelete,
      transferYear,
      onTransferYearChange,
      t,
      filterMode,
      onFilterModeChange,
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
      searchPlaceholder={t('search_by_number_or_notes')}
      enableRowSelection
      onRowSelectionChange={handleRowSelectionChange}
      rowSelection={rowSelection}
      toolbarButtons={[]}
      leftSection={toolbarLeft()}
      sectionOrder={['search', 'columns', 'leftSection']}
      emptyStateContent={
        <div className='text-center py-8 text-stone-500'>
          {t('no_budget_transfers_found')}
        </div>
      }
    />
  );
};

export default BudgetTransferTable;
