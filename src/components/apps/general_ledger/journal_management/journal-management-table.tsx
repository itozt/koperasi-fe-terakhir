'use client';

import {
  CheckCircle,
  Edit,
  Eye,
  Filter,
  MoreHorizontal,
  Plus,
  RotateCcw,
  ShieldAlert,
  Trash,
  XCircle,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { type GLJournalVoucher } from '@/hooks/general_ledger/new/journal';

import RenderDataTable, {
  type ApiResponseMeta,
  type DataTableColumn,
} from '@/components/commons/data-tables';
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

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

import {
  getJournalStatusConfig,
  getJournalStatusLabel,
} from './journal-status-utils';

// ============================================================================
// TYPES
// ============================================================================

interface JournalTableProps {
  data: GLJournalVoucher[];
  isLoading: boolean;
  selectedItems: GLJournalVoucher[];
  onSelectionChange: (items: GLJournalVoucher[]) => void;
  onOpenCreate: () => void;
  onOpenEdit: (item: GLJournalVoucher) => void;
  onOpenDetail: (item: GLJournalVoucher) => void;
  onDelete: (item: GLJournalVoucher, hard?: boolean) => void;
  onRestore: (item: GLJournalVoucher) => void;
  onPost: (item: GLJournalVoucher) => void;
  onVoid: (item: GLJournalVoucher) => void;
  onBulkDelete: (hard?: boolean) => void;
  onBulkRestore: () => void;
  onBulkPost: () => void;
  onBulkVoid: () => void;
  filterMode:
    | 'active'
    | 'draft'
    | 'posted'
    | 'void'
    | 'all'
    | 'deleted'
    | 'non_active';
  onFilterModeChange: (
    mode:
      | 'active'
      | 'draft'
      | 'posted'
      | 'void'
      | 'all'
      | 'deleted'
      | 'non_active',
  ) => void;
  onExportCSV: () => void;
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
  onOpenEdit: (item: GLJournalVoucher) => void,
  onOpenDetail: (item: GLJournalVoucher) => void,
  onDelete: (item: GLJournalVoucher, hard?: boolean) => void,
  onRestore: (item: GLJournalVoucher) => void,
  onPost: (item: GLJournalVoucher) => void,
  onVoid: (item: GLJournalVoucher) => void,
): DataTableColumn<GLJournalVoucher>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'trans_date',
        title: t('date'),
        sortable: true,
        render: (item: GLJournalVoucher) => (
          <div className='whitespace-nowrap font-medium text-stone-700 dark:text-stone-300'>
            {new Date(item.trans_date).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </div>
        ),
      },
      {
        accessor: 'transaction_number',
        title: t('number'),
        sortable: true,
        render: (item: GLJournalVoucher) => (
          <div className='flex items-center gap-2'>
            <span className='text-xs font-bold text-orange-600 dark:text-orange-400'>
              {item.transaction_number}
            </span>
          </div>
        ),
      },
      {
        accessor: 'status',
        title: t('status'),
        render: (item: GLJournalVoucher) => {
          const status = item.status;
          const config = getJournalStatusConfig(status);
          const Icon = config.icon;

          return (
            <div
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium border ${config.className}`}
            >
              <Icon className='h-3.5 w-3.5' />
              {getJournalStatusLabel(status, t)}
            </div>
          );
        },
      },
      {
        accessor: 'external_reference',
        title: t('reference'),
        hidden: true,
      },
      {
        accessor: 'description',
        title: t('description'),
        render: (item: GLJournalVoucher) => (
          <div
            className='max-w-[200px] truncate'
            title={item.description || undefined}
          >
            {item.description || '-'}
          </div>
        ),
      },
      {
        accessor: 'total_debit',
        title: t('total'),
        sortable: true,
        render: (item: GLJournalVoucher) => (
          <div className='font-medium text-stone-900 dark:text-stone-100'>
            {formatNumberDisplay(item.total_debit)}
          </div>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: (item: GLJournalVoucher) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' className='h-8 w-8 p-0'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuLabel>{t('action')}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => onOpenDetail(item)}>
                <Eye className='mr-2 h-4 w-4' />
                {t('view_detail')}
              </DropdownMenuItem>
              {item.status === 'DRAFT' && (
                <>
                  <DropdownMenuItem onClick={() => onOpenEdit(item)}>
                    <Edit className='mr-2 h-4 w-4' />
                    {t('edit')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onPost(item)}>
                    <CheckCircle className='mr-2 h-4 w-4' />
                    {t('post')}
                  </DropdownMenuItem>
                </>
              )}
              {item.status === 'POSTED' && (
                <DropdownMenuItem onClick={() => onVoid(item)}>
                  <XCircle className='mr-2 h-4 w-4' />
                  {t('void')}
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {item.is_deleted ? (
                <DropdownMenuItem onClick={() => onRestore(item)}>
                  <RotateCcw className='mr-2 h-4 w-4' />
                  {t('restore')}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() => onDelete(item)}
                  className='text-red-600 dark:text-red-400'
                >
                  <Trash className='mr-2 h-4 w-4' />
                  {t('delete')}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [onOpenEdit, onOpenDetail, onDelete, onRestore, onPost, onVoid, t],
  );
}

// ============================================================================
// EXPORT MENU
// ============================================================================

// ============================================================================
// EXPORT MENU REPLACED BY SHARED COMPONENT
// ============================================================================

interface BulkOperationsMenuProps {
  selectedCount: number;
  onBulkCreate: () => void;
  onBulkUpdate: () => void;
  onBulkDelete: (hard?: boolean) => void;
  onBulkRestore: () => void;
  onBulkPost: () => void;
  onBulkVoid: () => void;
  selectedItems: GLJournalVoucher[];
}

function BulkOperationsMenu({
  onBulkCreate,
  onBulkUpdate,
  onBulkDelete,
  onBulkRestore,
  onBulkPost,
  onBulkVoid,
  selectedItems,
}: BulkOperationsMenuProps) {
  const { t } = useTranslation();
  const deletedCount = selectedItems.filter(i => i.is_deleted).length;
  const softDeletableCount = selectedItems.filter(
    i => !i.is_deleted && i.status === 'DRAFT',
  ).length;

  const hardDeletableCount = selectedItems.filter(
    i => i.is_deleted && i.status === 'DRAFT',
  ).length;

  const draftCount = softDeletableCount;

  const postedCount = selectedItems.filter(
    i => !i.is_deleted && i.status === 'POSTED',
  ).length;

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
        <DropdownMenuItem onClick={onBulkUpdate} disabled={draftCount === 0}>
          <Edit className='mr-2 h-4 w-4' />
          {t('bulk_update')} ({draftCount})
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onBulkPost}
          disabled={draftCount === 0}
          className='text-green-600 dark:text-green-400'
        >
          <CheckCircle className='mr-2 h-4 w-4' />
          {t('post_journals')} ({draftCount})
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={onBulkVoid}
          disabled={postedCount === 0}
          className='text-red-600 dark:text-red-400'
        >
          <XCircle className='mr-2 h-4 w-4' />
          {t('void_journals')} ({postedCount})
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>{t('selection_actions')}</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => onBulkDelete(false)}
          disabled={softDeletableCount === 0}
          className='text-red-600 dark:text-red-400'
        >
          <Trash className='mr-2 h-4 w-4' />
          {t('soft_delete')} ({softDeletableCount})
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onBulkRestore} disabled={deletedCount === 0}>
          <RotateCcw className='mr-2 h-4 w-4' />
          {t('restore')} ({deletedCount})
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => onBulkDelete(true)}
          disabled={hardDeletableCount === 0}
          className='text-red-700 dark:text-red-500'
        >
          <ShieldAlert className='mr-2 h-4 w-4' />
          {t('hard_delete')} ({hardDeletableCount})
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const JournalTable: React.FC<JournalTableProps> = ({
  data,
  isLoading,
  selectedItems,
  onSelectionChange,
  onOpenCreate,
  onOpenEdit,
  onOpenDetail,
  onDelete,
  onRestore,
  onPost,
  onVoid,
  onBulkDelete,
  onBulkRestore,
  onFilterModeChange,
  onBulkPost,
  onBulkVoid,
  filterMode,
  onExportCSV,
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
  const columns = useColumns(
    onOpenEdit,
    onOpenDetail,
    onDelete,
    onRestore,
    onPost,
    onVoid,
  );

  const toolbarButtons = useMemo(() => {
    if (selectedItems.length === 0) return [];

    const softDeletableCount = selectedItems.filter(
      i => i.status === 'DRAFT' && !i.is_deleted,
    ).length;

    // Only show delete button if there are deletable items or if we want to show it disabled (current UI pattern hides if 0?)
    // Existing code showed it if selectedItems > 0.
    // Let's filter the action to only operate on valid items or show count of valid items.

    return [
      {
        label: t('delete_count', { count: softDeletableCount }),
        icon: <Trash className='h-4 w-4' />,
        onClick: () => onBulkDelete(false),
        show: softDeletableCount > 0, // Only show if we can delete something? Or show disabled?
        key: 'bulk-soft-delete',
        className:
          'text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20',
        disabled: softDeletableCount === 0,
      },
      {
        label: t('restore_count', { count: selectedItems.length }), // Restore doesn't seem restricted by status, just is_deleted
        icon: <RotateCcw className='h-4 w-4' />,
        onClick: onBulkRestore,
        show: true,
        key: 'bulk-restore',
        className: '',
      },
    ];
  }, [selectedItems, onBulkRestore, onBulkDelete, t]);

  const toolbar = useMemo(
    () => (
      <div className='flex flex-wrap items-center gap-2 gap-y-2'>
        <FilterToggle
          filterMode={filterMode}
          onChange={onFilterModeChange}
          options={['active', 'draft', 'posted', 'void', 'all', 'deleted']}
        />

        <ExportMenu
          onExportCSV={onExportCSV}
          printUrl={`/print/general_ledger/journal_management?tab=${filterMode}`}
        />

        <BulkOperationsMenu
          selectedCount={selectedItems.length}
          onBulkCreate={onOpenBulkCreate}
          onBulkUpdate={onOpenBulkUpdate}
          onBulkDelete={onBulkDelete}
          onBulkRestore={onBulkRestore}
          onBulkPost={onBulkPost}
          onBulkVoid={onBulkVoid}
          selectedItems={selectedItems}
        />

        <div className='h-8 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block' />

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
      filterMode,
      onFilterModeChange,
      onExportCSV,
      selectedItems,
      onOpenBulkCreate,
      onOpenBulkUpdate,
      onBulkDelete,
      onBulkRestore,
      onBulkPost,
      onBulkVoid,
      onOpenCreate,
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
    <RenderDataTable<GLJournalVoucher>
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

export { JournalTable };
