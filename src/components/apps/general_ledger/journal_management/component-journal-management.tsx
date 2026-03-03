'use client';

import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { GLJournalVoucher } from '@/hooks/general_ledger/new/journal';
import {
  useBulkHardDeleteJournalVouchers,
  useBulkRestoreJournalVouchers,
  useBulkSoftDeleteJournalVouchers,
  useExportJournalVouchersCSV,
  useGetAllJournalVouchers,
  useHardDeleteJournalVoucher,
  useRestoreJournalVoucher,
  useSoftDeleteJournalVoucher,
} from '@/hooks/general_ledger/new/journal';
import { journalVoucherKeys } from '@/hooks/general_ledger/new/journal/query-keys';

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
import { Button } from '@/components/ui/button';

import { JournalTable } from './journal-management-table';
import BulkOperationsModal from './modals/BulkOperationsModal';
import JournalDetailModal from './modals/JournalManagementDetailModal';
import JournalFormModal from './modals/JournalManagementFormModal';
import PostJournalModal from './modals/PostJournalModal';
import VoidJournalModal from './modals/VoidJournalModal';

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
  item?: GLJournalVoucher;
  items?: GLJournalVoucher[]; // Added for bulk filtered items
  hard: boolean;
  isBulk: boolean;
}

interface RestoreConfirmState {
  open: boolean;
  item?: GLJournalVoucher;
  isBulk: boolean;
}

type FilterMode =
  | 'active'
  | 'draft'
  | 'posted'
  | 'void'
  | 'all'
  | 'deleted'
  | 'non_active';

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

function useSelection<T extends { id: string | number; is_deleted?: boolean }>(
  data: T[],
) {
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
  selectedItems: GLJournalVoucher[];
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
  const effectiveItems = state.items ?? selectedItems;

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
                          count: effectiveItems.length,
                          total: effectiveItems.length,
                        })
                      : t('confirm_move_to_trash_bulk', {
                          count: effectiveItems.length,
                          total: effectiveItems.length,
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
                        name: state.item?.transaction_number ?? '',
                      })
                    : t('confirm_move_to_trash_single', {
                        name: state.item?.transaction_number ?? '',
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
  selectedItems: GLJournalVoucher[];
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
                    name: state.item?.transaction_number ?? '',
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

const ComponentJournal: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Pagination & Filters
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'id',
    sortOrder: 'desc',
  });

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);

  const [bulkMode, setBulkMode] = useState<'create' | 'update'>('create');

  // Data States
  const [selectedItem, setSelectedItem] = useState<GLJournalVoucher | null>(
    null,
  );
  const [detailId, setDetailId] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<FilterMode>('active');

  // Post and Void Modal States
  const [postModal, setPostModal] = useState<{
    open: boolean;
    items: GLJournalVoucher[];
  }>({ open: false, items: [] });

  const [voidModal, setVoidModal] = useState<{
    open: boolean;
    items: GLJournalVoucher[];
  }>({ open: false, items: [] });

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

  // Data Fetching
  const {
    data: response,
    isLoading,
    refetch, // ← Extract refetch function for auto-refresh
  } = useGetAllJournalVouchers({
    page: pagination.page,
    per_page: pagination.perPage,
    search: pagination.search || undefined,
    // Use proper server-side filtering
    only_deleted: filterMode === 'deleted' ? true : undefined,
    include_deleted: filterMode === 'all' ? true : undefined,
    status:
      filterMode === 'draft'
        ? 'DRAFT'
        : filterMode === 'posted'
          ? 'POSTED'
          : filterMode === 'void'
            ? 'VOID'
            : undefined,
    // Logic for tabs
    sort_by: pagination.sortBy,
    sort_order: pagination.sortOrder,
  });

  // Remove client-side filtering to respect server pagination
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
  const softDeleteMutation = useSoftDeleteJournalVoucher();
  const hardDeleteMutation = useHardDeleteJournalVoucher();
  const bulkSoftDeleteMutation = useBulkSoftDeleteJournalVouchers();
  const bulkHardDeleteMutation = useBulkHardDeleteJournalVouchers();
  const restoreMutation = useRestoreJournalVoucher();
  const bulkRestoreMutation = useBulkRestoreJournalVouchers();
  const exportCsvMutation = useExportJournalVouchersCSV();

  // Modal Handlers
  const handleOpenCreate = useCallback(() => {
    setDetailId(null);
    setSelectedItem(null);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((item: GLJournalVoucher) => {
    setDetailId(item.id);
    setSelectedItem(item);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((item: GLJournalVoucher) => {
    setDetailId(item.id);
    setIsDetailModalOpen(true);
  }, []);

  const handleOpenBulkCreate = useCallback(() => {
    setBulkMode('create');
    setIsBulkModalOpen(true);
  }, []);

  const handleOpenBulkUpdate = useCallback(() => {
    setBulkMode('update');
    setIsBulkModalOpen(true);
  }, []);

  // Post and Void Handlers
  const handlePostJournal = useCallback((item: GLJournalVoucher) => {
    setPostModal({ open: true, items: [item] });
  }, []);

  const handleVoidJournal = useCallback((item: GLJournalVoucher) => {
    setVoidModal({ open: true, items: [item] });
  }, []);

  const handleBulkPost = useCallback(() => {
    if (selectedItems.length === 0) return;
    const draftItems = selectedItems.filter(
      i => !i.is_deleted && i.status === 'DRAFT',
    );
    setPostModal({ open: true, items: draftItems });
  }, [selectedItems]);

  const handleBulkVoid = useCallback(() => {
    if (selectedItems.length === 0) return;
    const postedItems = selectedItems.filter(
      i => !i.is_deleted && i.status === 'POSTED',
    );
    setVoidModal({ open: true, items: postedItems });
  }, [selectedItems]);

  // Sync Handler
  const handleSync = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: journalVoucherKeys.all });
    toast.success(t('data_synced_successfully'));
  }, [queryClient, t]);

  // Delete Handlers
  const handleDelete = useCallback((item: GLJournalVoucher, hard = false) => {
    setDeleteConfirm({ open: true, item, hard, isBulk: false });
  }, []);

  const handleBulkDelete = useCallback(
    (hard = false) => {
      const validItems = selectedItems.filter(i => i.status === 'DRAFT');

      if (validItems.length === 0) return;

      setDeleteConfirm({
        open: true,
        hard,
        isBulk: true,
        item: undefined,
        items: validItems, // Pass filtered items
      });
    },
    [selectedItems],
  );

  const handleConfirmDelete = useCallback(() => {
    if (deleteConfirm.isBulk) {
      const ids = (deleteConfirm.items ?? selectedItems).map(i => i.id);
      if (deleteConfirm.hard) {
        bulkHardDeleteMutation.mutate(
          { ids },
          {
            onSuccess: () => {
              refetch(); // ← Auto-refetch
              clearSelection();
              setDeleteConfirm(prev => ({ ...prev, open: false }));
            },
          },
        );
      } else {
        bulkSoftDeleteMutation.mutate(
          { ids },
          {
            onSuccess: () => {
              refetch(); // ← Auto-refetch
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
            refetch(); // ← Auto-refetch
            setDeleteConfirm(prev => ({ ...prev, open: false }));
          },
        });
      } else {
        softDeleteMutation.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch(); // ← Auto-refetch
            setDeleteConfirm(prev => ({ ...prev, open: false }));
          },
        });
      }
    }
  }, [
    deleteConfirm,
    selectedItems,
    bulkSoftDeleteMutation,
    bulkHardDeleteMutation,
    softDeleteMutation,
    hardDeleteMutation,
    refetch,
    clearSelection,
  ]);

  // Restore Handlers
  const handleRestore = useCallback((item: GLJournalVoucher) => {
    setRestoreConfirm({ open: true, item, isBulk: false });
  }, []);

  const handleBulkRestore = useCallback(() => {
    if (selectedItems.length === 0) return;
    setRestoreConfirm({ open: true, isBulk: true, item: undefined });
  }, [selectedItems.length]);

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
            refetch(); // ← Auto-refetch
            clearSelection();
            setRestoreConfirm(prev => ({ ...prev, open: false }));
          },
        },
      );
    } else if (restoreConfirm.item) {
      restoreMutation.mutate(restoreConfirm.item.id, {
        onSuccess: () => {
          refetch(); // ← Auto-refetch
          setRestoreConfirm(prev => ({ ...prev, open: false }));
        },
      });
    }
  }, [
    restoreConfirm,
    selectedItems,
    bulkRestoreMutation,
    restoreMutation,
    refetch,
    clearSelection,
  ]);

  // Export Handler
  const handleExportCSV = useCallback(async () => {
    exportCsvMutation.mutate({
      only_deleted: filterMode === 'deleted' ? true : undefined,
      include_deleted: filterMode === 'all' ? true : undefined,
      status:
        filterMode === 'draft'
          ? 'DRAFT'
          : filterMode === 'posted'
            ? 'POSTED'
            : filterMode === 'void'
              ? 'VOID'
              : undefined,
      format: 'download',
    });
  }, [filterMode, exportCsvMutation]);

  return (
    <>
      {/* Page Header */}
      <div className='flex flex-col gap-6'>
        <div className='flex items-center justify-between border-l-4 border-orange-500 pl-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
              {t('journal_management')}
            </h1>
            <p className='text-sm text-stone-500 dark:text-stone-400'>
              {t('journal_management_description')}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              variant='outline'
              size='sm'
              onClick={handleSync}
              className='gap-2 bg-orange-500 text-white hover:bg-orange-600 hover:text-white'
            >
              <RefreshCw className='h-4 w-4' />
              {t('sync')}
            </Button>
          </div>
        </div>

        <JournalTable
          data={data}
          isLoading={isLoading}
          selectedItems={selectedItems}
          onSelectionChange={handleSelectionChange}
          onOpenCreate={handleOpenCreate}
          onOpenEdit={handleOpenEdit}
          onOpenDetail={handleOpenDetail}
          onDelete={handleDelete}
          onRestore={handleRestore}
          onPost={handlePostJournal}
          onVoid={handleVoidJournal}
          onBulkDelete={handleBulkDelete}
          onBulkRestore={handleBulkRestore}
          onBulkPost={handleBulkPost}
          onBulkVoid={handleBulkVoid}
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
          meta={meta}
        />
      </div>

      {/* Modals */}
      <JournalDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />

      <JournalFormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        dataToEdit={selectedItem}
        onSuccess={refetch} // ← Pass refetch callback
      />

      <BulkOperationsModal
        open={isBulkModalOpen}
        onOpenChange={setIsBulkModalOpen}
        mode={bulkMode}
        selectedItems={selectedItems.filter(
          item =>
            !item.is_deleted &&
            (bulkMode === 'update' ? item.status === 'DRAFT' : true),
        )}
        onSuccess={() => {
          refetch(); // ← Trigger table refresh
          clearSelection();
        }}
      />

      <PostJournalModal
        open={postModal.open}
        onOpenChange={(open: boolean) =>
          setPostModal(prev => ({ ...prev, open }))
        }
        journals={postModal.items}
        onSuccess={() => {
          refetch(); // ← Auto-refetch after post
          setPostModal({ open: false, items: [] });
          clearSelection();
        }}
      />

      <VoidJournalModal
        open={voidModal.open}
        onOpenChange={(open: boolean) =>
          setVoidModal(prev => ({ ...prev, open }))
        }
        journals={voidModal.items}
        onSuccess={() => {
          refetch(); // ← Auto-refetch after void
          setVoidModal({ open: false, items: [] });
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
          softDeleteMutation.isPending ||
          hardDeleteMutation.isPending ||
          bulkSoftDeleteMutation.isPending ||
          bulkHardDeleteMutation.isPending
        }
        t={t}
      />

      <RestoreConfirmDialog
        state={restoreConfirm}
        onOpenChange={open => setRestoreConfirm(prev => ({ ...prev, open }))}
        selectedItems={selectedItems}
        onConfirm={handleConfirmRestore}
        isPending={bulkRestoreMutation.isPending}
        t={t}
      />
    </>
  );
};

export default ComponentJournal;
