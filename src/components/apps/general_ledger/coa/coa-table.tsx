'use client';

import {
  Ban,
  CircleCheck,
  Download,
  Edit,
  Eye,
  FileDown,
  Filter,
  MoreHorizontal,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  Trash,
} from 'lucide-react';
import React, { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { GLAccount } from '@/hooks/general_ledger/new/gl_account/types';

// Assuming formatBalance helper exists or we implement simple version inline if not imported
// If formatBalance is not exported from utils, we can use Intl directly as done in previous valid code.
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
// import { Coa } from '@/helpers/utils/general_ledger/coa'; // Removed

// ============================================================================
// TYPES
// ============================================================================

export interface CoaTableProps {
  data: GLAccount[];
  isLoading: boolean;
  onOpenDetail: (item: GLAccount) => void;
  onEdit: (item: GLAccount) => void;
  onDelete: (item: GLAccount, soft: boolean) => void;
  onRestore: (item: GLAccount) => void;
  onSuspend: (item: GLAccount) => void;
  onCreate: () => void;
  onBulkOperation: (mode: 'create' | 'update') => void;
  onBulkAction: (
    action: 'delete' | 'restore' | 'suspend',
    items: GLAccount[],
    hard?: boolean,
  ) => void;
  selectedItems: GLAccount[];
  setSelectedItems: (items: GLAccount[]) => void;
  serverPage: number;
  serverPageSize: number;
  serverTotalRecords: number;
  onServerPageChange: (page: number) => void;
  onServerPageSizeChange: (pageSize: number) => void;
  onServerSearch: (search: string) => void;
  onServerSortChange: (id: string, dir: 'asc' | 'desc') => void;
  meta: ApiResponseMeta;
  filterMode: 'active' | 'all' | 'deleted' | 'non_active';
  onFilterModeChange: (
    mode: 'active' | 'all' | 'deleted' | 'non_active',
  ) => void;
  onExportCSV: () => void;
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(
  onOpenDetail: (item: GLAccount) => void,
  onEdit: (item: GLAccount) => void,
  onDelete: (item: GLAccount, soft: boolean) => void,
  onRestore: (item: GLAccount) => void,
  onSuspend: (item: GLAccount) => void,
): DataTableColumn<GLAccount>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'account_no',
        title: t('account_no'),
        sortable: true,
        width: 150,
        render: row => (
          <span className='font-semibold text-stone-700 dark:text-orange-400'>
            {row.account_no}
          </span>
        ),
      },
      {
        accessor: 'name', // Corrected from account_name
        title: t('account_name'),
        sortable: true,
        render: row => (
          <div className='flex items-center gap-2'>
            <span
              className={`font-medium ${
                row.is_header
                  ? 'text-stone-900 dark:text-stone-100'
                  : 'text-stone-600 dark:text-stone-400'
              }`}
              style={{ paddingLeft: `${(row.depth_level || 0) * 1.5}rem` }} // Corrected from level
            >
              {row.name}
            </span>
            {row.is_header && (
              <span className='rounded bg-stone-100 px-1.5 py-0.5 text-[10px] uppercase text-stone-500 dark:bg-stone-800 dark:text-stone-400'>
                {t('header')}
              </span>
            )}
          </div>
        ),
      },
      {
        accessor: 'account_type_id',
        title: t('account_type'),
        sortable: true,
        render: row => (
          <span className='text-sm text-stone-600 dark:text-stone-400'>
            {row.account_type?.name_id || '-'} {/* Corrected from name */}
          </span>
        ),
      },
      {
        accessor: 'current_balance', // Corrected from balance
        title: t('balance'),
        sortable: false,
        textAlign: 'right',
        render: row => {
          const balance = parseFloat(row.current_balance || '0');
          return (
            <span
              className={`text-sm ${
                balance < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-stone-700 dark:text-stone-300'
              }`}
            >
              {new Intl.NumberFormat('id-ID', {
                minimumFractionDigits: 2,
              }).format(balance)}
            </span>
          );
        },
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        width: 80,
        render: row => (
          <ActionMenu
            row={row}
            onDetail={onOpenDetail}
            onEdit={onEdit}
            onDelete={onDelete}
            onRestore={onRestore}
            onSuspend={onSuspend}
          />
        ),
      },
    ],
    [t, onOpenDetail, onEdit, onDelete, onRestore, onSuspend],
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface ActionMenuProps {
  row: GLAccount;
  onDetail: (item: GLAccount) => void;
  onEdit: (item: GLAccount) => void;
  onDelete: (item: GLAccount, soft: boolean) => void;
  onRestore: (item: GLAccount) => void;
  onSuspend: (item: GLAccount) => void;
}

function ActionMenu({
  row,
  onDetail,
  onEdit,
  onDelete,
  onRestore,
  onSuspend,
}: ActionMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <span className='sr-only'>{t('open_menu')}</span>
          <MoreHorizontal className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='dark:bg-stone-950 border-stone-200 dark:border-stone-800'
      >
        <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => onDetail(row)}>
          <Eye className='mr-2 h-4 w-4' />
          {t('view_details')}
        </DropdownMenuItem>

        {/* Edit allowed only for active items */}
        {!row.is_deleted && !row.is_suspended && (
          <DropdownMenuItem onClick={() => onEdit(row)}>
            <Edit className='mr-2 h-4 w-4' />
            {t('edit')}
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />

        {/* Suspend/Activate - LEAF NODES ONLY */}
        {!row.is_header && (
          <DropdownMenuItem
            onClick={() => onSuspend(row)}
            className={row.is_suspended ? 'text-green-600' : 'text-orange-600'}
          >
            <ShieldAlert className='mr-2 h-4 w-4' />
            {row.is_suspended ? t('activate') : t('suspend')}
          </DropdownMenuItem>
        )}

        {/* Delete / Restore Actions */}
        {!row.is_deleted ? (
          <DropdownMenuItem
            onClick={() => onDelete(row, false)}
            className='text-red-600 dark:text-red-400'
          >
            <Trash className='mr-2 h-4 w-4' />
            {t('soft_delete')}
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem onClick={() => onRestore(row)}>
              <RotateCcw className='mr-2 h-4 w-4' />
              {t('restore')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(row, true)}
              className='text-red-600 dark:text-red-400'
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

interface FilterToggleProps {
  filterMode: 'active' | 'all' | 'deleted' | 'non_active';
  onChange: (value: 'active' | 'all' | 'deleted' | 'non_active') => void;
}

function FilterToggle({ filterMode, onChange }: FilterToggleProps) {
  const { t } = useTranslation();

  const labels = {
    active: t('active'),
    non_active: t('suspended'),
    all: t('all_items'),
    deleted: t('only_deleted'),
  };

  const icons = {
    active: <CircleCheck className='mr-2 h-4 w-4 text-green-600' />,
    non_active: <Ban className='mr-2 h-4 w-4 text-orange-600' />,
    all: <Filter className='mr-2 h-4 w-4 text-blue-600' />,
    deleted: <Trash className='mr-2 h-4 w-4 text-red-600' />,
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='h-8 min-w-[140px] justify-between border-dashed border-stone-300 bg-white px-3 text-xs font-medium text-stone-700 shadow-sm hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300 dark:hover:bg-stone-900'
        >
          <div className='flex items-center gap-2'>
            {icons[filterMode]}
            <span>{labels[filterMode]}</span>
          </div>
          <Filter className='ml-2 h-3.5 w-3.5 text-stone-400' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-56 p-1'>
        <DropdownMenuLabel className='px-2 py-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400'>
          {t('filter_by_status')}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className='-mx-1 my-1 border-stone-200 dark:border-stone-800' />

        <DropdownMenuItem
          onClick={() => onChange('active')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium focus:bg-stone-100 dark:focus:bg-stone-800'
        >
          <CircleCheck className='mr-2 h-4 w-4 text-green-600' />
          {t('active')}
          {filterMode === 'active' && (
            <CircleCheck className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
          )}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => onChange('non_active')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium focus:bg-stone-100 dark:focus:bg-stone-800'
        >
          <Ban className='mr-2 h-4 w-4 text-orange-600' />
          {t('suspended')}
          {filterMode === 'non_active' && (
            <CircleCheck className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
          )}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => onChange('all')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium focus:bg-stone-100 dark:focus:bg-stone-800'
        >
          <Filter className='mr-2 h-4 w-4 text-blue-600' />
          {t('all_items')}
          {filterMode === 'all' && (
            <CircleCheck className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
          )}
        </DropdownMenuItem>

        <DropdownMenuSeparator className='-mx-1 my-1 border-stone-200 dark:border-stone-800' />

        <DropdownMenuItem
          onClick={() => onChange('deleted')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 focus:bg-red-50 dark:focus:bg-red-900/10'
        >
          <Trash className='mr-2 h-4 w-4' />
          {t('only_deleted')}
          {filterMode === 'deleted' && (
            <CircleCheck className='ml-auto h-4 w-4' />
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

interface ExportMenuProps {
  onExportCSV: () => void;
  filterMode: 'active' | 'all' | 'deleted' | 'non_active';
}

function ExportMenu({ onExportCSV, filterMode }: ExportMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='h-9 border-stone-200 bg-white text-stone-600 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400 dark:hover:bg-stone-900 px-2 sm:px-3'
        >
          <Download className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('export')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuItem onClick={onExportCSV}>
          <FileDown className='mr-2 h-4 w-4' />
          {t('csv_format')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() =>
            window.open(
              `/print/general_ledger/coa?filter_mode=${filterMode}`,
              '_blank',
            )
          }
        >
          <Printer className='mr-2 h-4 w-4' />
          {t('print_report')}
        </DropdownMenuItem>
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
  onBulkSuspend: () => void;
  selectedItems: GLAccount[];
}

function BulkOperationsMenu({
  selectedCount,
  onBulkCreate,
  onBulkUpdate,
  onBulkDelete,
  onBulkRestore,
  onBulkSuspend,
  selectedItems,
}: BulkOperationsMenuProps) {
  const { t } = useTranslation();

  const activeCount = selectedItems.filter(i => i && !i.is_deleted).length;
  const deletedCount = selectedItems.filter(i => i?.is_deleted).length;
  const leafNodesCount = selectedItems.filter(i => !i.is_header).length;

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
      <DropdownMenuContent align='end' className='w-56'>
        <DropdownMenuLabel>{t('create_and_update')}</DropdownMenuLabel>
        <DropdownMenuItem onClick={onBulkCreate}>
          <Plus className='mr-2 h-4 w-4' />
          {t('bulk_create')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onBulkUpdate}
          disabled={selectedCount === 0 || activeCount === 0}
        >
          <Edit className='mr-2 h-4 w-4' />
          {t('bulk_update')} ({selectedCount})
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onBulkSuspend}
          disabled={selectedCount === 0 || leafNodesCount === 0}
        >
          <ShieldAlert className='mr-2 h-4 w-4' />
          <span className='truncate'>{t('suspend_activate')}</span>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>{t('selection_actions')}</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => onBulkDelete(false)}
          disabled={activeCount === 0}
          className='text-red-600 dark:text-red-400'
        >
          <Trash className='mr-2 h-4 w-4' />
          {t('soft_delete')} ({selectedCount})
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onBulkRestore} disabled={deletedCount === 0}>
          <RotateCcw className='mr-2 h-4 w-4' />
          {t('restore')} ({selectedCount})
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onBulkDelete(true)}
          disabled={deletedCount === 0}
          className='text-red-700 dark:text-red-500'
        >
          <ShieldAlert className='mr-2 h-4 w-4' />
          {t('hard_delete')} ({selectedCount})
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CoaTable: React.FC<CoaTableProps> = ({
  data,
  isLoading,
  onOpenDetail,
  onEdit,
  onDelete,
  onRestore,
  onSuspend,
  onCreate,
  onBulkOperation,
  onBulkAction,
  selectedItems,
  setSelectedItems,
  serverPage,
  serverPageSize,
  serverTotalRecords,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSearch,
  onServerSortChange,
  meta,
  filterMode,
  onFilterModeChange,
  onExportCSV,
}) => {
  const { t } = useTranslation();
  const columns = useColumns(
    onOpenDetail,
    onEdit,
    onDelete,
    onRestore,
    onSuspend,
  );

  const handleBulkDelete = useCallback(
    (hard: boolean = false) => {
      onBulkAction('delete', selectedItems, hard);
    },
    [onBulkAction, selectedItems],
  );

  const handleBulkRestore = useCallback(() => {
    onBulkAction('restore', selectedItems);
  }, [onBulkAction, selectedItems]);

  const handleBulkSuspend = useCallback(() => {
    onBulkAction('suspend', selectedItems);
  }, [onBulkAction, selectedItems]);

  const toolbarButtons = useMemo(() => {
    if (selectedItems.length === 0) return [];

    return [
      {
        label: `${t('soft_delete')} (${selectedItems.length})`,
        icon: <Trash className='h-4 w-4' />,
        onClick: () => handleBulkDelete(false),
        show: true,
        key: 'bulk-soft-delete',
        className:
          'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20',
      },
      {
        label: `${t('restore')} (${selectedItems.length})`,
        icon: <RotateCcw className='h-4 w-4' />,
        onClick: handleBulkRestore,
        show: true,
        key: 'bulk-restore',
        className: '',
      },
      {
        label: `${t('hard_delete')} (${selectedItems.length})`,
        icon: <ShieldAlert className='h-4 w-4' />,
        onClick: () => handleBulkDelete(true),
        show: true,
        key: 'bulk-hard-delete',
        className:
          'text-red-700 hover:bg-red-100 dark:text-red-500 dark:hover:bg-red-900/30',
      },
    ];
  }, [selectedItems.length, t, handleBulkDelete, handleBulkRestore]);

  const toolbar = useMemo(
    () => (
      <div className='flex flex-wrap items-center gap-2 gap-y-2'>
        <FilterToggle filterMode={filterMode} onChange={onFilterModeChange} />

        <div className='h-8 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block' />

        <ExportMenu onExportCSV={onExportCSV} filterMode={filterMode} />

        <BulkOperationsMenu
          selectedCount={selectedItems.length}
          onBulkCreate={() => onBulkOperation('create')}
          onBulkUpdate={() => onBulkOperation('update')}
          onBulkDelete={handleBulkDelete}
          onBulkRestore={handleBulkRestore}
          onBulkSuspend={handleBulkSuspend}
          selectedItems={selectedItems}
        />

        <div className='h-8 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block' />

        <Button
          onClick={onCreate}
          size='sm'
          className='h-9 bg-orange-600 px-3 sm:px-4 font-semibold text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-700 shadow-sm'
        >
          <Plus className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('create')}</span>
        </Button>
      </div>
    ),
    [
      filterMode,
      onFilterModeChange,
      onExportCSV,
      onCreate,
      onBulkOperation,
      handleBulkDelete,
      handleBulkRestore,
      handleBulkSuspend,
      selectedItems,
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
    <RenderDataTable<GLAccount>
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
      onRowSelectionChange={setSelectedItems}
      rowSelection={rowSelection}
      rowClassName={row => {
        if (row.is_deleted)
          return 'bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400';
        if (row.is_suspended)
          return 'bg-orange-50 dark:bg-orange-900/10 text-orange-600 dark:text-orange-400';
        return '';
      }}
      toolbarButtons={toolbarButtons}
      rightSection={toolbar}
      sectionOrder={[
        'leftSection',
        'search',
        'columns',
        'filter',
        'rightSection',
      ]}
      meta={meta}
    />
  );
};

export default CoaTable;
