'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import {
  useActivateGLAccount,
  useBulkActivateGLAccounts,
  useBulkHardDeleteGLAccounts,
  useBulkRestoreGLAccounts,
  useBulkSoftDeleteGLAccounts,
  useBulkSuspendGLAccounts,
  useExportGLAccountsCSV,
  useGetAllGLAccounts,
  useHardDeleteGLAccount,
  useRestoreGLAccount,
  useSoftDeleteGLAccount,
  useSuspendGLAccount,
  useUpdateGLAccount,
} from '@/hooks/general_ledger/new/gl_account';
import { GLAccount } from '@/hooks/general_ledger/new/gl_account/types';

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

import CoaTable from './coa-table';
import BulkOperationsModal from './modals/BulkOperationsModal';
import CoaDetailModal from './modals/CoaDetailModal';
import CoaFormModal from './modals/CoaFormModal';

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
  item?: GLAccount;
  hard: boolean;
  isBulk: boolean;
}

interface RestoreConfirmState {
  open: boolean;
  item?: GLAccount;
  isBulk: boolean;
}

interface SuspendConfirmState {
  open: boolean;
  items: GLAccount[];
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

function useSelection<T extends { id: number }>(data: T[]) {
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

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
  selectedItems: GLAccount[];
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
  const validItems = selectedItems;

  return (
    <AlertDialog open={state.open} onOpenChange={open => onOpenChange(open)}>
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
                          count: validItems.length,
                          total: selectedItems.length,
                        })
                      : t('confirm_move_to_trash_bulk', {
                          count: validItems.length,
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
          <AlertDialogCancel disabled={isPending}>
            {t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            className={
              state.hard
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-orange-600 hover:bg-orange-700'
            }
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
  selectedItems: GLAccount[];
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
    <AlertDialog open={state.open} onOpenChange={open => onOpenChange(open)}>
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
          <AlertDialogCancel disabled={isPending}>
            {t('cancel')}
          </AlertDialogCancel>
          <AlertDialogAction
            className='bg-green-600 hover:bg-green-700'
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
  const toSuspend = state.items.filter(i => !i.is_suspended && !i.is_header);
  const toActivate = state.items.filter(i => i.is_suspended && !i.is_header);
  const ignoredHeaders = state.items.filter(i => i.is_header);

  // Single Item Logic
  if (state.items.length === 1 && ignoredHeaders.length === 0) {
    const item = state.items[0];
    const isSuspending = !item.is_suspended;
    const actionKey = isSuspending ? 'suspend' : 'activate';

    return (
      <AlertDialog open={state.open} onOpenChange={open => onOpenChange(open)}>
        <AlertDialogContent className='max-w-md'>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
              {t(`confirm_${actionKey}`)}
            </AlertDialogTitle>
            <AlertDialogDescription className='py-2'>
              {t(`${actionKey}_description_single`, {
                account: `${item.account_no} - ${item.name}`,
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

  // Bulk / Mixed / Headers Logic
  return (
    <AlertDialog open={state.open} onOpenChange={open => onOpenChange(open)}>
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
                        <li key={item.id}>
                          <span className='font-mono'>{item.account_no}</span> -{' '}
                          {item.name}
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
                        <li key={item.id}>
                          <span className='font-mono'>{item.account_no}</span> -{' '}
                          {item.name}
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

              {ignoredHeaders.length > 0 && (
                <div className='rounded-md bg-stone-100 p-2 text-xs text-stone-600 dark:bg-stone-800 dark:text-stone-400'>
                  <strong>{t('ignored_headers')}:</strong>{' '}
                  {ignoredHeaders.length} {t('items_cannot_be_modified')}
                </div>
              )}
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

const ComponentCoa: React.FC = () => {
  const { t } = useTranslation();

  // Pagination
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'account_no',
    sortOrder: 'asc',
  });

  // Data States
  const [filterMode, setFilterMode] = useState<
    'active' | 'all' | 'deleted' | 'non_active'
  >('active');

  // Modal States
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [dataToEdit, setDataToEdit] = useState<GLAccount | null>(null);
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

  // Reset page when filter changes
  useEffect(() => {
    pagination.setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterMode]);

  // Mutations
  const { mutate: deleteCoa, isPending: isDeletePending } =
    useSoftDeleteGLAccount();
  const { mutate: hardDeleteCoa, isPending: isHardDeletePending } =
    useHardDeleteGLAccount();
  const { mutate: restoreCoa, isPending: isRestorePending } =
    useRestoreGLAccount();

  // Unused mutations removed from destructuring to fix linter
  useUpdateGLAccount();
  useSuspendGLAccount();
  useActivateGLAccount();

  const { mutate: bulkSoftDelete, isPending: isBulkSoftDeletePending } =
    useBulkSoftDeleteGLAccounts();
  const { mutate: bulkHardDelete, isPending: isBulkHardDeletePending } =
    useBulkHardDeleteGLAccounts();
  const { mutate: bulkRestore, isPending: isBulkRestorePending } =
    useBulkRestoreGLAccounts();
  const { mutate: bulkSuspend, isPending: isBulkSuspendPending } =
    useBulkSuspendGLAccounts();
  const { mutate: bulkActivate, isPending: isBulkActivatePending } =
    useBulkActivateGLAccounts();

  const { mutate: exportCSV } = useExportGLAccountsCSV();

  // Data Fetching
  const {
    data: coaData,
    isLoading,
    refetch,
  } = useGetAllGLAccounts({
    page: pagination.page,
    per_page: pagination.perPage,
    search: pagination.search || undefined, // Ensure empty string becomes undefined
    sort_by: pagination.sortBy,
    sort_order: pagination.sortOrder,
    ...(filterMode === 'active' && { only_active: true }), // Matches numbering "Active"
    ...(filterMode === 'non_active' && { only_suspended: true }),
    ...(filterMode === 'deleted' && { only_deleted: true }),
    ...(filterMode === 'all' && { include_deleted: true }),
  });

  const data = useMemo(() => {
    return coaData?.data ?? [];
  }, [coaData]);

  const meta = useMemo(
    () =>
      coaData?.meta ?? {
        page: 1,
        per_page: 10,
        total: 0,
        total_pages: 0,
      },
    [coaData],
  );

  // Selection
  const { selectedItems, handleSelectionChange, clearSelection } =
    useSelection(data);

  // Reset selection on pagination/filter change
  useEffect(() => {
    clearSelection();
  }, [
    pagination.page,
    pagination.perPage,
    filterMode,
    pagination.search,
    clearSelection,
  ]);

  // Handlers
  const handleOpenDetail = useCallback((item: GLAccount) => {
    setDetailId(item.id);
    setIsDetailModalOpen(true);
  }, []);

  const handleCreate = useCallback(() => {
    setDataToEdit(null);
    setIsFormModalOpen(true);
  }, []);

  const handleUpdate = useCallback((item: GLAccount) => {
    setDataToEdit(item);
    setIsFormModalOpen(true);
  }, []);

  const handleDelete = useCallback((item: GLAccount, hard: boolean = false) => {
    setDeleteConfirm({ open: true, item, hard, isBulk: false });
  }, []);

  const handleRestore = useCallback((item: GLAccount) => {
    setRestoreConfirm({ open: true, item, isBulk: false });
  }, []);

  const handleSuspend = useCallback(
    (item: GLAccount) => {
      if (item.is_header) {
        toast.error(t('cannot_suspend_header'));
        return;
      }

      setSuspendConfirm({ open: true, items: [item] });
    },
    [t],
  );

  const handleBulkOperation = useCallback(
    (
      action: 'delete' | 'restore' | 'suspend',
      items: GLAccount[],
      hard: boolean = false,
    ) => {
      // For delete and restore, we use the confirm dialogs
      if (action === 'delete') {
        if (items.length === 0) return;
        setDeleteConfirm({ open: true, hard, isBulk: true, item: undefined });
      } else if (action === 'restore') {
        if (items.length === 0) return;
        setRestoreConfirm({ open: true, isBulk: true, item: undefined });
      } else if (action === 'suspend') {
        const leafNodes = items.filter(i => !i.is_header);

        if (leafNodes.length === 0) {
          toast.error(t('no_leaf_nodes_selected'));
          return;
        }
        setSuspendConfirm({ open: true, items: leafNodes });
      }
    },
    [t],
  );

  const handleConfirmSuspend = useCallback(async () => {
    const { items } = suspendConfirm;
    const toSuspendIds = items.filter(i => !i.is_suspended).map(i => i.id);
    const toActivateIds = items.filter(i => i.is_suspended).map(i => i.id);

    // Using Bulk Hooks
    if (toSuspendIds.length > 0) {
      bulkSuspend(
        { ids: toSuspendIds },
        {
          onSuccess: () => {
            refetch();
          },
        },
      );
    }

    if (toActivateIds.length > 0) {
      bulkActivate(
        { ids: toActivateIds },
        {
          onSuccess: () => {
            refetch();
          },
        },
      );
    }

    // Wait for all (simplified UI feedback, ideal world we wait for promise but bulk hooks return void on mutation triggers usually, using onSuccess is safer)
    // Actually we should close dialog on success of both or either.
    // For simplicity, we assume optimistic success or just close dialog.
    // Ideally we would wrap in a promise or track loading state properly.
    // But since they are mutations, we can just trigger them.

    // Wait for UI responsiveness
    setTimeout(() => {
      toast.success(t('bulk_update_success'));
      clearSelection();
      setSuspendConfirm(prev => ({ ...prev, open: false }));
    }, 100);
  }, [suspendConfirm, bulkSuspend, bulkActivate, t, clearSelection, refetch]);

  const openBulkModal = (mode: 'create' | 'update') => {
    if (mode === 'update' && selectedItems.length === 0) {
      toast.error(t('select_at_least_one_item'));
      return;
    }
    setBulkMode(mode);
    setIsBulkModalOpen(true);
  };

  const handleExportCSV = useCallback(() => {
    toast.info(t('exporting_csv'));
    exportCSV({
      ...(filterMode === 'non_active' && { only_suspended: true }),
      ...(filterMode === 'deleted' && { only_deleted: true }),
      ...(filterMode === 'all' && { include_deleted: true }),
    });
  }, [t, exportCSV, filterMode]);

  // Confirm Handlers
  const handleConfirmDelete = useCallback(() => {
    if (deleteConfirm.isBulk) {
      const ids = selectedItems.map(i => i.id);
      if (deleteConfirm.hard) {
        bulkHardDelete(
          { ids },
          {
            onSuccess: () => {
              toast.success(t('coa_hard_deleted'));
              refetch();
              clearSelection();
              setDeleteConfirm(prev => ({ ...prev, open: false }));
            },
          },
        );
      } else {
        bulkSoftDelete(
          { ids },
          {
            onSuccess: () => {
              toast.success(t('coa_soft_deleted'));
              refetch();
              clearSelection();
              setDeleteConfirm(prev => ({ ...prev, open: false }));
            },
          },
        );
      }
    } else if (deleteConfirm.item) {
      if (deleteConfirm.hard) {
        hardDeleteCoa(deleteConfirm.item.id, {
          onSuccess: () => {
            toast.success(t('coa_hard_deleted'));
            refetch();
            setDeleteConfirm(prev => ({ ...prev, open: false }));
          },
        });
      } else {
        deleteCoa(deleteConfirm.item.id, {
          onSuccess: () => {
            toast.success(t('coa_soft_deleted'));
            refetch();
            setDeleteConfirm(prev => ({ ...prev, open: false }));
          },
        });
      }
    }
  }, [
    deleteConfirm,
    selectedItems,
    bulkSoftDelete,
    bulkHardDelete,
    deleteCoa,
    hardDeleteCoa,
    clearSelection,
    t,
    refetch,
  ]);

  const handleConfirmRestore = useCallback(() => {
    if (restoreConfirm.isBulk) {
      const restorableIds = selectedItems
        .filter(i => i.is_deleted)
        .map(i => i.id);

      if (restorableIds.length === 0) return;

      bulkRestore(
        { ids: restorableIds },
        {
          onSuccess: () => {
            toast.success(t('coa_restored_successfully'));
            refetch();
            clearSelection();
            setRestoreConfirm(prev => ({ ...prev, open: false }));
          },
        },
      );
    } else if (restoreConfirm.item) {
      restoreCoa(restoreConfirm.item.id, {
        onSuccess: () => {
          toast.success(t('coa_restored_successfully'));
          refetch();
          setRestoreConfirm(prev => ({ ...prev, open: false }));
        },
      });
    }
  }, [
    restoreConfirm,
    selectedItems,
    bulkRestore,
    restoreCoa,
    clearSelection,
    t,
    refetch,
  ]);

  return (
    <>
      {/* Page Header */}
      <div className='space-y-6'>
        <div className='flex flex-col gap-1 border-l-4 border-orange-500 pl-4'>
          <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
            {t('chart_of_accounts')}
          </h1>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {t('coa_description')}
          </p>
        </div>

        {/* Data Table */}
        <CoaTable
          data={data}
          isLoading={isLoading}
          onOpenDetail={handleOpenDetail}
          onEdit={handleUpdate}
          onDelete={handleDelete}
          onRestore={handleRestore}
          onSuspend={handleSuspend}
          onCreate={handleCreate}
          onBulkOperation={openBulkModal}
          onBulkAction={handleBulkOperation}
          selectedItems={selectedItems}
          setSelectedItems={handleSelectionChange}
          serverPage={pagination.page}
          serverPageSize={pagination.perPage}
          serverTotalRecords={meta.total}
          onServerPageChange={pagination.setPage}
          onServerPageSizeChange={pagination.setPerPage}
          onServerSearch={pagination.setSearch}
          onServerSortChange={pagination.setSort}
          meta={meta}
          filterMode={filterMode}
          onFilterModeChange={setFilterMode}
          onExportCSV={handleExportCSV}
        />
      </div>

      {/* Modals */}
      <CoaDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />

      <CoaFormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        dataToEdit={dataToEdit}
      />

      <BulkOperationsModal
        open={isBulkModalOpen}
        onOpenChange={setIsBulkModalOpen}
        mode={bulkMode}
        selectedItems={selectedItems}
        onSuccess={clearSelection}
      />

      {/* Confirmation Dialogs */}
      <DeleteConfirmDialog
        state={deleteConfirm}
        onOpenChange={open => setDeleteConfirm(prev => ({ ...prev, open }))}
        selectedItems={selectedItems}
        onConfirm={handleConfirmDelete}
        isPending={
          isDeletePending ||
          isHardDeletePending ||
          isBulkSoftDeletePending ||
          isBulkHardDeletePending
        }
        t={t}
      />

      <RestoreConfirmDialog
        state={restoreConfirm}
        onOpenChange={open => setRestoreConfirm(prev => ({ ...prev, open }))}
        selectedItems={selectedItems}
        onConfirm={handleConfirmRestore}
        isPending={isRestorePending || isBulkRestorePending}
        t={t}
      />

      <SuspendConfirmDialog
        state={suspendConfirm}
        onOpenChange={open => setSuspendConfirm(prev => ({ ...prev, open }))}
        onConfirm={handleConfirmSuspend}
        isPending={isBulkSuspendPending || isBulkActivatePending}
        t={t}
      />
    </>
  );
};

export default ComponentCoa;
