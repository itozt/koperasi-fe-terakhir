'use client';

import type { TFunction } from 'i18next';
import {
  Edit,
  Eye,
  Filter,
  MoreHorizontal,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Progress } from '@/components/ui/progress';

import type { BudgetControl } from '@/helpers/utils/general_ledger/budget_control';
import {
  BUDGET_STATUS,
  formatBudgetAmount,
  getBudgetStatus,
} from '@/helpers/utils/general_ledger/budget_control';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetControlTableProps {
  data: BudgetControl[];
  isLoading: boolean;
  selectedItems: BudgetControl[];
  onSelectionChange: (items: BudgetControl[]) => void;
  onOpenCreate: () => void;
  onOpenEdit: (item: BudgetControl) => void;
  onOpenDetail: (item: BudgetControl) => void;
  onOpenCheckBudget: () => void;
  onDelete: (item: BudgetControl, hard?: boolean) => void;
  onRestore: (item: BudgetControl) => void;
  onBulkDelete: (hard?: boolean) => void;
  onBulkRestore: () => void;
  filterMode?: 'active' | 'all' | 'deleted';
  onFilterModeChange?: (value: 'active' | 'all' | 'deleted') => void;
  onOpenBulkCreate: () => void;
  onOpenBulkUpdate: () => void;
  serverPage: number;
  serverPageSize: number;
  serverTotalRecords: number;
  onServerPageChange: (page: number) => void;
  onServerPageSizeChange: (pageSize: number) => void;
  onServerSearch: (query: string) => void;
  onServerSortChange: (field: string, direction: 'asc' | 'desc') => void;
  meta?: ApiResponseMeta;
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(
  onOpenEdit: (item: BudgetControl) => void,
  onOpenDetail: (item: BudgetControl) => void,
  onDelete: (item: BudgetControl, hard?: boolean) => void,
  onRestore: (item: BudgetControl) => void,
): DataTableColumn<BudgetControl>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'accounting_period_name',
        title: t('period'),
        sortable: true,
        render: row => (
          <span className='font-medium text-stone-700 dark:text-stone-300 whitespace-nowrap'>
            {row.accounting_period_name}
          </span>
        ),
      },
      {
        accessor: 'coa_number',
        title: t('chart_of_account'),
        sortable: true,
        render: row => (
          <div className='flex flex-col'>
            <span className='font-mono font-semibold text-orange-600 dark:text-orange-400'>
              {row.coa_number}
            </span>
            <span className='text-xs text-stone-500 line-clamp-1'>
              {row.coa_name}
            </span>
          </div>
        ),
      },
      {
        accessor: 'amount',
        title: t('budget_amount'),
        sortable: true,
        render: row => (
          <span className='font-mono font-medium text-stone-900 dark:text-stone-100'>
            {formatBudgetAmount(row.amount)}
          </span>
        ),
      },
      {
        accessor: 'actual_amount',
        title: t('actual_usage'),
        sortable: true,
        render: row => (
          <div className='flex flex-col gap-1'>
            <span className='font-mono text-stone-700 dark:text-stone-300'>
              {formatBudgetAmount(row.actual_amount)}
            </span>
            <span className='text-[10px] text-stone-500 whitespace-nowrap'>
              {t('remaining')}:{' '}
              <span
                className={
                  parseFloat(row.remaining_budget) < 0
                    ? 'text-red-500 font-bold'
                    : 'text-green-600 font-medium'
                }
              >
                {formatBudgetAmount(row.remaining_budget)}
              </span>
            </span>
          </div>
        ),
      },
      {
        accessor: 'usage_percent',
        title: t('utilization'),
        sortable: true,
        render: row => {
          const percent = parseFloat(row.usage_percent);
          const status = getBudgetStatus(row);

          let colorClass = 'bg-stone-200';
          if (status === BUDGET_STATUS.EXCEEDED) colorClass = 'bg-red-500';
          else if (status === BUDGET_STATUS.OVER_BUDGET)
            colorClass = 'bg-orange-500';
          else if (status === BUDGET_STATUS.ON_BUDGET)
            colorClass = 'bg-green-500';
          else colorClass = 'bg-sky-500'; // Under budget

          return (
            <div className='flex flex-col gap-1 min-w-[120px]'>
              <div className='flex justify-between items-center text-xs'>
                <span
                  className={`font-mono font-bold ${percent > 100 ? 'text-red-600' : 'text-stone-700 dark:text-stone-300'}`}
                >
                  {percent}%
                </span>
                {status !== BUDGET_STATUS.UNDER_BUDGET && (
                  <StatusBadge status={status} t={t} />
                )}
              </div>
              <Progress
                value={Math.min(percent, 100)}
                className='h-2 bg-stone-100 dark:bg-stone-800'
                indicatorClassName={colorClass}
              />
            </div>
          );
        },
      },
      {
        accessor: 'updated_at',
        title: t('last_updated'),
        sortable: true,
        render: row => (
          <span className='text-xs text-stone-500'>
            {row.updated_at
              ? new Date(row.updated_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : '-'}
          </span>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: row => (
          <ActionMenu
            row={row}
            onEdit={onOpenEdit}
            onDetail={onOpenDetail}
            onDelete={onDelete}
            onRestore={onRestore}
          />
        ),
      },
    ],
    [onOpenEdit, onOpenDetail, onDelete, onRestore, t],
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

function StatusBadge({ status, t }: { status: string; t: TFunction }) {
  if (status === BUDGET_STATUS.EXCEEDED) {
    return (
      <span className='inline-flex items-center rounded-sm bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-900/30 dark:text-red-400'>
        {t('exceeded')}
      </span>
    );
  }
  if (status === BUDGET_STATUS.OVER_BUDGET) {
    return (
      <span className='inline-flex items-center rounded-sm bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'>
        {t('warning')}
      </span>
    );
  }
  return null;
}

interface ActionMenuProps {
  row: BudgetControl;
  onEdit: (item: BudgetControl) => void;
  onDetail: (item: BudgetControl) => void;
  onDelete: (item: BudgetControl, hard?: boolean) => void;
  onRestore: (item: BudgetControl) => void;
}

function ActionMenu({
  row,
  onEdit,
  onDetail,
  onDelete,
  onRestore,
}: ActionMenuProps) {
  const { t } = useTranslation();
  // Placeholder logic for deleted check, can be updated when API supports deleted_at in list
  const isDeleted = false;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='h-8 w-8 p-0 hover:bg-stone-100 dark:hover:bg-stone-800 focus-visible:ring-1 focus-visible:ring-orange-500'
        >
          <span className='sr-only'>{t('open_menu')}</span>
          <MoreHorizontal className='h-4 w-4 text-stone-500' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='dark:bg-stone-950 border-stone-200 dark:border-stone-800'
      >
        <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {!isDeleted ? (
          <>
            <DropdownMenuItem onClick={() => onDetail(row)}>
              <Eye className='mr-2 h-4 w-4' />
              {t('view_details')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onEdit(row)}>
              <Edit className='mr-2 h-4 w-4' />
              {t('edit')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(row, false)}
              className='text-red-600 focus:text-red-700 dark:text-red-400 dark:focus:text-red-300'
            >
              <Trash className='mr-2 h-4 w-4' />
              {t('soft_delete')}
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem onClick={() => onDetail(row)}>
              <Eye className='mr-2 h-4 w-4' />
              {t('view_details')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onRestore(row)}
              className='text-green-600 dark:text-green-400'
            >
              <RotateCcw className='mr-2 h-4 w-4' />
              {t('restore')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(row, true)}
              className='text-red-600 focus:text-red-700 dark:text-red-400 dark:focus:text-red-300'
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

interface BulkOperationsMenuProps {
  selectedCount: number;
  onBulkCreate: () => void;
  onBulkUpdate: () => void;
  onBulkDelete: (hard?: boolean) => void;
  onBulkRestore: () => void;
}

function BulkOperationsMenu({
  selectedCount,
  onBulkCreate,
  onBulkUpdate,
  onBulkDelete,
  onBulkRestore,
}: BulkOperationsMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='h-9 border-stone-200 bg-white text-stone-600 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400 dark:hover:bg-stone-900 px-2 sm:px-3'
        >
          <Filter className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('bulk_operations')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        <DropdownMenuLabel>{t('create_and_update')}</DropdownMenuLabel>
        <DropdownMenuItem onClick={onBulkCreate}>
          <Plus className='mr-2 h-4 w-4' />
          {t('bulk_create')}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onBulkUpdate} disabled={selectedCount === 0}>
          <Edit className='mr-2 h-4 w-4' />
          {t('bulk_update_count', { count: selectedCount })}
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>{t('selection_actions')}</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => onBulkDelete(false)}
          disabled={selectedCount === 0}
          className='text-red-600 dark:text-red-400'
        >
          <Trash className='mr-2 h-4 w-4' />
          {t('soft_delete_count', { count: selectedCount })}
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onBulkRestore} disabled={true}>
          <RotateCcw className='mr-2 h-4 w-4' />
          {t('restore_count', { count: 0 })}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => onBulkDelete(true)}
          disabled={selectedCount === 0}
          className='text-red-700 dark:text-red-500'
        >
          <ShieldAlert className='mr-2 h-4 w-4' />
          {t('hard_delete_count', { count: selectedCount })}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const BudgetControlTable: React.FC<BudgetControlTableProps> = ({
  data,
  isLoading,
  selectedItems,
  onSelectionChange,
  onOpenCreate,
  onOpenEdit,
  onOpenDetail,
  onOpenCheckBudget,
  onDelete,
  onRestore,
  onBulkDelete,
  onBulkRestore,
  filterMode: _filterMode = 'active',
  onFilterModeChange: _onFilterModeChange,
  onOpenBulkCreate,
  onOpenBulkUpdate,
  serverPage,
  serverPageSize,
  serverTotalRecords,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSearch,
  onServerSortChange,
  meta,
}) => {
  const { t } = useTranslation();
  const columns = useColumns(onOpenEdit, onOpenDetail, onDelete, onRestore);

  const toolbarButtons = useMemo(() => {
    if (selectedItems.length === 0) return [];

    return [
      {
        label: t('delete_count', { count: selectedItems.length }),
        icon: <Trash className='h-4 w-4' />,
        onClick: () => onBulkDelete(false),
        show: true,
        key: 'bulk-soft-delete',
        className:
          'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20',
      },
    ];
  }, [selectedItems.length, onBulkDelete, t]);

  const toolbar = useMemo(
    () => (
      <div className='flex flex-wrap items-center gap-2 gap-y-2'>
        <BulkOperationsMenu
          selectedCount={selectedItems.length}
          onBulkCreate={onOpenBulkCreate}
          onBulkUpdate={onOpenBulkUpdate}
          onBulkDelete={onBulkDelete}
          onBulkRestore={onBulkRestore}
        />

        <div className='h-8 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block' />

        <Button
          onClick={onOpenCheckBudget}
          size='sm'
          variant='outline'
          className='h-9 px-3 sm:px-4 font-semibold border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-500 dark:text-blue-400 dark:hover:bg-blue-950/20'
        >
          <Filter className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('check_budget')}</span>
        </Button>

        <Button
          onClick={onOpenCreate}
          size='sm'
          className='h-9 bg-orange-600 px-3 sm:px-4 font-semibold text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-700 shadow-sm'
        >
          <Plus className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('create')}</span>
        </Button>
      </div>
    ),
    [
      onOpenCreate,
      onOpenCheckBudget,
      onOpenBulkCreate,
      onOpenBulkUpdate,
      onBulkDelete,
      onBulkRestore,
      selectedItems.length,
      t,
    ],
  );

  const rowSelection = useMemo(() => {
    const selection: Record<string, boolean> = {};
    selectedItems.forEach(item => {
      if (item?.id) {
        selection[String(item.id)] = true;
      }
    });
    return selection;
  }, [selectedItems]);

  return (
    <RenderDataTable<BudgetControl>
      data={data}
      columns={columns}
      isLoading={isLoading}
      primaryKeyField='id'
      paginationMode='server'
      serverPage={serverPage}
      serverPageSize={serverPageSize}
      serverTotalRecords={serverTotalRecords}
      onServerPageChange={onServerPageChange}
      onServerPageSizeChange={onServerPageSizeChange}
      onServerSearch={onServerSearch}
      onServerSortChange={onServerSortChange}
      enableRowSelection={true}
      onRowSelectionChange={onSelectionChange}
      rowSelection={rowSelection}
      toolbarButtons={toolbarButtons}
      rightSection={toolbar}
      sectionOrder={['search', 'columns', 'filter', 'rightSection']}
      meta={meta}
    />
  );
};

export default BudgetControlTable;
