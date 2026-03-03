'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { TransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/types';
import { useActivateTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/useActivateTransactionNumbering';
import { useBulkActivateTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkActivateTransactionNumberings';
import { useBulkHardDeleteTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkHardDeleteTransactionNumberings';
import { useBulkRestoreTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkRestoreTransactionNumberings';
import { useBulkSoftDeleteTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkSoftDeleteTransactionNumberings';
import { useBulkSuspendTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkSuspendTransactionNumberings';
import { useExportTransactionNumberingsCSV } from '@/hooks/general_ledger/new/transaction_numbering/useExportTransactionNumberingsCSV';
import { useGetAllTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useGetAllTransactionNumberings';
import { useHardDeleteTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/useHardDeleteTransactionNumbering';
import { useRestoreTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/useRestoreTransactionNumbering';
import { useSoftDeleteTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/useSoftDeleteTransactionNumbering';
import { useSuspendTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/useSuspendTransactionNumbering';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import BulkOperationsModal from './modals/BulkOperationsModal';
import NumberingDetailModal from './modals/NumberingDetailModal';
import NumberingFormModal from './modals/NumberingFormModal';
import NumberingTable from './numbering-table';

// ============================================================================
// TYPES
// ============================================================================

interface PaginationState {
  page: number;
  perPage: number;
  search: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

interface DeleteConfirmState {
  open: boolean;
  item?: TransactionNumbering;
  hard: boolean;
  isBulk: boolean;
}

interface RestoreConfirmState {
  open: boolean;
  item?: TransactionNumbering;
  isBulk: boolean;
}

interface SuspendConfirmState {
  open: boolean;
  items: TransactionNumbering[];
}

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

function usePagination(initialState: PaginationState) {
  const [state, setState] = useState(initialState);

  const handlers = useMemo(
    () => ({
      setPage: (page: number) => setState(prev => ({ ...prev, page })),
      setPerPage: (perPage: number) =>
        setState(prev => ({ ...prev, perPage, page: 1 })),
      setSearch: (search: string) =>
        setState(prev => ({ ...prev, search, page: 1 })),
      setSort: (sortBy: string, sortOrder: 'asc' | 'desc') =>
        setState(prev => ({ ...prev, sortBy, sortOrder, page: 1 })),
    }),
    [],
  );

  return { ...state, ...handlers };
}

function useSelection<T extends { id: string | number }>(data: T[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string | number>>(
    new Set(),
  );

  const selectedItems = useMemo(() => {
    if (selectedIds.size === 0) return [];
    return data.filter(item => selectedIds.has(item.id));
  }, [data, selectedIds]);

  const handleSelectionChange = useCallback((items: T[]) => {
    const ids = new Set(items.map(item => item?.id).filter(Boolean));
    setSelectedIds(ids);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  return { selectedIds, selectedItems, handleSelectionChange, clearSelection };
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DeleteDialogProps {
  state: DeleteConfirmState;
  onOpenChange: (open: boolean) => void;
  selectedItems: TransactionNumbering[];
  onConfirm: () => void;
  isPending: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}

function DeleteConfirmDialog({
  state,
  onOpenChange,
  selectedItems,
  onConfirm,
  isPending,
  t,
}: DeleteDialogProps) {
  return (
    <AlertDialog open={state.open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
            {state.hard
              ? t('delete_permanently_question')
              : t('move_to_trash_question')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            {state.isBulk ? (
              <div className='flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300'>
                <p
                  dangerouslySetInnerHTML={{
                    __html: state.hard
                      ? t('confirm_delete_permanently_bulk', {
                          count: selectedItems.length,
                          total: selectedItems.length,
                        })
                      : t('confirm_move_to_trash_bulk', {
                          count: selectedItems.length,
                          total: selectedItems.length,
                        }),
                  }}
                />
              </div>
            ) : (
              <span
                className='text-sm text-stone-700 dark:text-stone-300'
                dangerouslySetInnerHTML={{
                  __html: state.hard
                    ? t('confirm_delete_permanently_single', {
                        name: state.item?.name ?? '',
                      })
                    : t('confirm_move_to_trash_single', {
                        name: state.item?.name ?? '',
                      }),
                }}
              />
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isPending}
            className='border-2 border-stone-300 font-bold hover:bg-stone-100 dark:border-stone-700'
          >
            {t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            className={`border-2 font-bold shadow-md ${
              state.hard
                ? 'border-red-700 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
                : 'border-orange-700 bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800'
            }`}
            onClick={onConfirm}
            disabled={isPending}
          >
            {state.hard ? t('delete_permanently') : t('move_to_trash')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface RestoreDialogProps {
  state: RestoreConfirmState;
  onOpenChange: (open: boolean) => void;
  selectedItems: TransactionNumbering[];
  onConfirm: () => void;
  isPending: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}

function RestoreConfirmDialog({
  state,
  onOpenChange,
  selectedItems,
  onConfirm,
  isPending,
  t,
}: RestoreDialogProps) {
  const deletedItems = selectedItems.filter(i => i.is_deleted);
  const activeItems = selectedItems.filter(i => !i.is_deleted);

  return (
    <AlertDialog open={state.open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-700 dark:text-stone-100'>
            {t('restore_items_question')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            {state.isBulk ? (
              <div className='flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300'>
                <p
                  dangerouslySetInnerHTML={{
                    __html: t('confirm_restore_bulk', {
                      count: deletedItems.length,
                      total: selectedItems.length,
                    }),
                  }}
                />
                {activeItems.length > 0 && (
                  <ActiveItemsWarning count={activeItems.length} t={t} />
                )}
              </div>
            ) : (
              <span
                className='text-stone-700 dark:text-stone-300'
                dangerouslySetInnerHTML={{
                  __html: t('confirm_restore_single', {
                    name: state.item?.name ?? '',
                  }),
                }}
              />
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isPending}
            className='border-2 border-stone-300 font-bold hover:bg-stone-100 dark:border-stone-700'
          >
            {t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            className='border-2 border-green-700 bg-gradient-to-r from-green-600 to-green-700 font-bold shadow-md hover:from-green-700 hover:to-green-800'
            disabled={isPending || (state.isBulk && deletedItems.length === 0)}
            onClick={onConfirm}
          >
            {t('restore')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface SuspendDialogProps {
  state: SuspendConfirmState;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}

function SuspendConfirmDialog({
  state,
  onOpenChange,
  onConfirm,
  isPending,
  t,
}: SuspendDialogProps) {
  const toSuspend = state.items.filter(i => !i.is_suspended);
  const toActivate = state.items.filter(i => i.is_suspended);

  // Single Item Logic
  if (state.items.length === 1) {
    const item = state.items[0];
    const isSuspending = !item.is_suspended;
    const actionKey = isSuspending ? 'suspend' : 'activate';

    return (
      <AlertDialog open={state.open} onOpenChange={onOpenChange}>
        <AlertDialogContent className='max-w-md'>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
              {t(`confirm_${actionKey}`)}
            </AlertDialogTitle>
            <AlertDialogDescription className='py-2 text-stone-500 dark:text-stone-400'>
              {t(`${actionKey}_description_single`, {
                account: `${item.transaction_type?.name || item.transaction_type_id} - ${item.name}`,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction onClick={onConfirm} disabled={isPending}>
              {isPending ? t('processing') : t(`yes_${actionKey}`)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  // Bulk / Mixed Logic
  return (
    <AlertDialog open={state.open} onOpenChange={onOpenChange}>
      <AlertDialogContent className='max-w-xl'>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
            {t('suspend_activate_confirmation')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className='flex flex-col gap-4 py-4'>
              <Tabs
                defaultValue={toSuspend.length > 0 ? 'suspend' : 'activate'}
              >
                <TabsList className='grid w-full grid-cols-2'>
                  <TabsTrigger
                    value='suspend'
                    disabled={toSuspend.length === 0}
                  >
                    {t('to_suspend')} ({toSuspend.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value='activate'
                    disabled={toActivate.length === 0}
                  >
                    {t('to_activate')} ({toActivate.length})
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value='suspend'
                  className='max-h-60 overflow-y-auto rounded-md border p-2 text-sm'
                >
                  {toSuspend.length > 0 ? (
                    <ul className='list-disc pl-4 space-y-1'>
                      {toSuspend.map(item => (
                        <li
                          key={item.id}
                          className='text-stone-700 dark:text-stone-300'
                        >
                          <span className='font-mono font-bold'>
                            {item.transaction_type?.name ||
                              item.transaction_type_id}
                          </span>{' '}
                          - {item.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='text-stone-500 italic p-2'>
                      {t('no_items_to_suspend')}
                    </p>
                  )}
                </TabsContent>

                <TabsContent
                  value='activate'
                  className='max-h-60 overflow-y-auto rounded-md border p-2 text-sm'
                >
                  {toActivate.length > 0 ? (
                    <ul className='list-disc pl-4 space-y-1'>
                      {toActivate.map(item => (
                        <li
                          key={item.id}
                          className='text-stone-700 dark:text-stone-300'
                        >
                          <span className='font-mono font-bold'>
                            {item.transaction_type?.name ||
                              item.transaction_type_id}
                          </span>{' '}
                          - {item.name}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='text-stone-500 italic p-2'>
                      {t('no_items_to_activate')}
                    </p>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>
            {t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={
              isPending || (toSuspend.length === 0 && toActivate.length === 0)
            }
          >
            {isPending ? t('processing') : t('confirm_changes')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function ActiveItemsWarning({
  count,
  t,
}: {
  count: number;
  t: (key: string, params?: Record<string, string | number>) => string;
}) {
  return (
    <div className='rounded-md bg-orange-50 p-3 text-xs text-orange-800 dark:bg-orange-900/20 dark:text-orange-300'>
      <p className='font-bold'>{t('active_items_ignored', { count })}</p>
      <p className='mt-1'>{t('active_items_ignored_description')}</p>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const ComponentNumbering: React.FC = () => {
  const { t } = useTranslation();

  // Pagination & Filters
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'name',
    sortOrder: 'asc',
  });

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  // Data States
  const [selectedItem, setSelectedItem] = useState<TransactionNumbering | null>(
    null,
  );
  const [detailPkid, setDetailPkid] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<
    'active' | 'all' | 'deleted' | 'non_active'
  >('active');
  const [bulkMode, setBulkMode] = useState<'create' | 'update'>('create');

  // Dialog States
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    hard: false,
    isBulk: false,
  });

  const [restoreConfirm, setRestoreConfirm] = useState<RestoreConfirmState>({
    open: false,
    isBulk: false,
  });

  const [suspendConfirm, setSuspendConfirm] = useState<SuspendConfirmState>({
    open: false,
    items: [],
  });

  const {
    data: response,
    isLoading,
    refetch,
  } = useGetAllTransactionNumberings({
    page: pagination.page,
    per_page: pagination.perPage,
    search: pagination.search || undefined,
    only_deleted: filterMode === 'deleted',
    include_deleted: filterMode === 'all',
    only_suspended: filterMode === 'non_active',
    only_active: filterMode === 'active',
    sort_by: pagination.sortBy,
    sort_order: pagination.sortOrder,
  });

  const data = useMemo(() => {
    return response?.data ?? [];
  }, [response]);

  const meta = useMemo(
    () =>
      response?.meta ?? {
        page: 1,
        per_page: 10,
        total: 0,
        total_pages: 0,
      },
    [response],
  );

  // Selection
  const { selectedItems, handleSelectionChange, clearSelection } =
    useSelection(data);

  // Mutations
  const deleteMutation = useSoftDeleteTransactionNumbering();
  const hardDeleteMutation = useHardDeleteTransactionNumbering();
  const bulkDeleteMutation = useBulkSoftDeleteTransactionNumberings();
  const bulkHardDeleteMutation = useBulkHardDeleteTransactionNumberings();
  const restoreMutation = useRestoreTransactionNumbering();
  const bulkRestoreMutation = useBulkRestoreTransactionNumberings();
  const exportCsvMutation = useExportTransactionNumberingsCSV();
  const activateMutation = useActivateTransactionNumbering();
  const suspendMutation = useSuspendTransactionNumbering();
  const bulkSuspendMutation = useBulkSuspendTransactionNumberings();
  const bulkActivateMutation = useBulkActivateTransactionNumberings();

  // Modal Handlers
  const handleOpenCreate = useCallback(() => {
    setDetailPkid(null);
    setSelectedItem(null);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((item: TransactionNumbering) => {
    setDetailPkid(item.id);
    setSelectedItem(item);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((item: TransactionNumbering) => {
    setDetailPkid(item.id);
    setIsDetailModalOpen(true);
  }, []);

  const handleOpenBulkCreate = useCallback(() => {
    setBulkMode('create');
    setIsBulkModalOpen(true);
  }, []);

  const handleOpenBulkUpdate = useCallback(() => {
    if (selectedItems.length === 0) {
      toast.warning(t('no_items_selected'));
      return;
    }
    setBulkMode('update');
    setIsBulkModalOpen(true);
  }, [selectedItems, t]);

  // Delete Handlers
  const handleDelete = useCallback(
    (item: TransactionNumbering, hard = false) => {
      setDeleteConfirm({ open: true, item, hard, isBulk: false });
    },
    [],
  );

  const handleBulkDelete = useCallback(
    (hard = false) => {
      if (selectedItems.length === 0) return;
      setDeleteConfirm({ open: true, hard, isBulk: true, item: undefined });
    },
    [selectedItems.length],
  );

  const handleConfirmDelete = useCallback(() => {
    if (deleteConfirm.isBulk) {
      const ids = selectedItems.map(i => i.id);
      if (deleteConfirm.hard) {
        bulkHardDeleteMutation.mutate(
          { ids },
          {
            onSuccess: () => {
              refetch();
              clearSelection();
              setDeleteConfirm(prev => ({ ...prev, open: false }));
            },
          },
        );
      } else {
        bulkDeleteMutation.mutate(
          { ids },
          {
            onSuccess: () => {
              refetch();
              clearSelection();
              setDeleteConfirm(prev => ({ ...prev, open: false }));
            },
          },
        );
      }
    } else if (deleteConfirm.item) {
      if (deleteConfirm.hard) {
        hardDeleteMutation.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch();
            setDeleteConfirm(prev => ({ ...prev, open: false }));
          },
        });
      } else {
        deleteMutation.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch();
            setDeleteConfirm(prev => ({ ...prev, open: false }));
          },
        });
      }
    }
  }, [
    deleteConfirm,
    selectedItems,
    bulkDeleteMutation,
    bulkHardDeleteMutation,
    deleteMutation,
    hardDeleteMutation,
    clearSelection,
    refetch,
  ]);

  // Restore Handlers
  const handleRestore = useCallback((item: TransactionNumbering) => {
    setRestoreConfirm({ open: true, item, isBulk: false });
  }, []);

  const handleBulkRestore = useCallback(() => {
    if (selectedItems.length === 0) return;
    setRestoreConfirm({ open: true, isBulk: true, item: undefined });
  }, [selectedItems.length]);

  const handleSuspend = useCallback((item: TransactionNumbering) => {
    setSuspendConfirm({ open: true, items: [item] });
  }, []);

  const handleBulkSuspend = useCallback(() => {
    if (selectedItems.length === 0) {
      toast.warning(t('no_items_selected'));
      return;
    }
    setSuspendConfirm({ open: true, items: selectedItems });
  }, [selectedItems, t]);

  const handleConfirmRestore = useCallback(() => {
    if (restoreConfirm.isBulk) {
      const restorableIds = selectedItems
        .filter(i => i.is_deleted)
        .map(i => i.id);

      if (restorableIds.length === 0) return;

      bulkRestoreMutation.mutate(
        { ids: restorableIds },
        {
          onSuccess: () => {
            refetch();
            clearSelection();
            setRestoreConfirm(prev => ({ ...prev, open: false }));
          },
        },
      );
    } else if (restoreConfirm.item) {
      restoreMutation.mutate(restoreConfirm.item.id, {
        onSuccess: () => {
          refetch();
          setRestoreConfirm(prev => ({ ...prev, open: false }));
        },
      });
    }
  }, [
    restoreConfirm,
    selectedItems,
    bulkRestoreMutation,
    restoreMutation,
    clearSelection,
    refetch,
  ]);

  const handleConfirmSuspend = useCallback(async () => {
    const { items } = suspendConfirm;
    const toSuspendIds = items.filter(i => !i.is_suspended).map(i => i.id);
    const toActivateIds = items.filter(i => i.is_suspended).map(i => i.id);

    const promises: Promise<void>[] = [];

    if (toSuspendIds.length > 0) {
      promises.push(
        new Promise((resolve, reject) => {
          bulkSuspendMutation.mutate(
            { ids: toSuspendIds },
            {
              onSuccess: () => {
                refetch();
                resolve();
              },
              onError: reject,
            },
          );
        }),
      );
    }

    if (toActivateIds.length > 0) {
      promises.push(
        new Promise((resolve, reject) => {
          bulkActivateMutation.mutate(
            { ids: toActivateIds },
            {
              onSuccess: () => {
                refetch();
                resolve();
              },
              onError: reject,
            },
          );
        }),
      );
    }

    await Promise.all(promises);
    toast.success(t('bulk_update_success'));
    clearSelection();
    setSuspendConfirm(prev => ({ ...prev, open: false }));
  }, [
    suspendConfirm,
    bulkSuspendMutation,
    bulkActivateMutation,
    t,
    clearSelection,
    refetch,
  ]);

  // Export Handler
  const handleExportCSV = useCallback(async () => {
    exportCsvMutation.mutate({
      only_deleted: filterMode === 'deleted',
      include_deleted: filterMode === 'all',
      only_suspended: filterMode === 'non_active',
      only_active: filterMode === 'active',
    });
  }, [filterMode, exportCsvMutation]);

  return (
    <div className='w-full'>
      {/* Page Header */}
      <div className='space-y-6'>
        <div className='flex flex-col gap-1 border-l-4 border-orange-500 pl-4'>
          <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
            {t('numbering')}
          </h1>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {t('numbering_description')}
          </p>
        </div>

        {/* Data Table */}
        <NumberingTable
          data={data}
          isLoading={isLoading}
          selectedItems={selectedItems}
          onSelectionChange={handleSelectionChange}
          onOpenCreate={handleOpenCreate}
          onOpenEdit={handleOpenEdit}
          onOpenDetail={handleOpenDetail}
          onDelete={handleDelete}
          onRestore={handleRestore}
          onSuspend={handleSuspend}
          onBulkDelete={handleBulkDelete}
          onBulkRestore={handleBulkRestore}
          onBulkSuspend={handleBulkSuspend}
          filterMode={filterMode}
          onFilterModeChange={setFilterMode}
          onExportCSV={handleExportCSV}
          onOpenBulkCreate={handleOpenBulkCreate}
          onOpenBulkUpdate={handleOpenBulkUpdate}
          serverPage={pagination.page}
          serverPageSize={pagination.perPage}
          serverTotalRecords={meta.total}
          onServerPageChange={pagination.setPage}
          onServerPageSizeChange={pagination.setPerPage}
          onServerSearch={pagination.setSearch}
          onServerSortChange={pagination.setSort}
          serverSortBy={pagination.sortBy}
          serverSortOrder={pagination.sortOrder}
          meta={meta}
        />
      </div>

      {/* Modals */}
      <NumberingDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        pkid={detailPkid}
      />

      <NumberingFormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        dataToEdit={selectedItem}
        onSuccess={refetch}
      />

      <BulkOperationsModal
        open={isBulkModalOpen}
        onOpenChange={setIsBulkModalOpen}
        mode={bulkMode}
        selectedItems={selectedItems}
        onSuccess={() => {
          refetch();
          clearSelection();
        }}
      />

      {/* Confirmation Dialogs */}
      <DeleteConfirmDialog
        state={deleteConfirm}
        onOpenChange={open => setDeleteConfirm(prev => ({ ...prev, open }))}
        selectedItems={selectedItems}
        onConfirm={handleConfirmDelete}
        isPending={
          deleteMutation.isPending ||
          hardDeleteMutation.isPending ||
          bulkDeleteMutation.isPending ||
          bulkHardDeleteMutation.isPending
        }
        t={t}
      />

      <RestoreConfirmDialog
        state={restoreConfirm}
        onOpenChange={open => setRestoreConfirm(prev => ({ ...prev, open }))}
        selectedItems={selectedItems}
        onConfirm={handleConfirmRestore}
        isPending={restoreMutation.isPending || bulkRestoreMutation.isPending}
        t={t}
      />

      <SuspendConfirmDialog
        state={suspendConfirm}
        onOpenChange={open => setSuspendConfirm(prev => ({ ...prev, open }))}
        onConfirm={handleConfirmSuspend}
        isPending={
          suspendMutation.isPending ||
          activateMutation.isPending ||
          bulkSuspendMutation.isPending ||
          bulkActivateMutation.isPending
        }
        t={t}
      />

      <style jsx global>{`
        /* Styles for AlertDialog content if needed, though Tailwind classes handles it */
      `}</style>
    </div>
  );
};

export default ComponentNumbering;
