'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/types';
import { useBulkSoftDeleteBudgetTransfers } from '@/hooks/general_ledger/new/account_budget/useBulkSoftDeleteBudgetTransfers';
import { useGetAllBudgetTransfers } from '@/hooks/general_ledger/new/account_budget/useGetAllBudgetTransfers';
import { useHardDeleteBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/useHardDeleteBudgetTransfer';
import { useRestoreBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/useRestoreBudgetTransfer';
import { useSoftDeleteBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/useSoftDeleteBudgetTransfer';

import BudgetTransferTable from '@/components/apps/general_ledger/budget_control/budget-transfer-table';
import { BudgetTransferDetailModal } from '@/components/apps/general_ledger/budget_control/modals/BudgetTransferDetailModal';
import BudgetTransferFormModal from '@/components/apps/general_ledger/budget_control/modals/BudgetTransferFormModal';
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
  item?: AccountBudgetTransfer;
  isBulk: boolean;
  hard?: boolean;
}

interface RestoreConfirmState {
  open: boolean;
  item?: AccountBudgetTransfer;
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
  selectedItems: AccountBudgetTransfer[];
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
    <AlertDialog open={state.open} onOpenChange={open => onOpenChange(open)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
            {t('delete_question')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            {state.isBulk ? (
              <div className='flex flex-col gap-2 text-sm text-stone-700 dark:text-stone-300'>
                <p>
                  {t('confirm_delete_bulk_transfer', {
                    count: selectedItems.length,
                    total: selectedItems.length,
                  })}
                </p>
              </div>
            ) : (
              <span className='text-sm text-stone-700 dark:text-stone-300'>
                {t('confirm_delete_single_transfer')}
              </span>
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
            className='border-2 border-red-700 bg-gradient-to-r from-red-600 to-red-700 font-bold shadow-md hover:from-red-700 hover:to-red-800'
            onClick={onConfirm}
            disabled={isPending}
          >
            {t('delete')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface RestoreDialogProps {
  state: RestoreConfirmState;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  t: (key: string) => string;
}

function RestoreConfirmDialog({
  state,
  onOpenChange,
  onConfirm,
  isPending,
  t,
}: RestoreDialogProps) {
  return (
    <AlertDialog open={state.open} onOpenChange={open => onOpenChange(open)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
            {t('restore_budget_transfer')}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t('confirm_restore_budget_transfer')}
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
            onClick={onConfirm}
            disabled={isPending}
          >
            {t('restore')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const BudgetTransferTab: React.FC = () => {
  const { t } = useTranslation();

  // State: Pagination & Filters
  const [transferYear, setTransferYear] = useState<number | undefined>(
    new Date().getFullYear(),
  );
  const [filterMode, setFilterMode] = useState<'active' | 'all' | 'deleted'>(
    'all',
  );

  const {
    page,
    perPage,
    search,
    sortBy,
    sortOrder,
    setPage,
    setPerPage,
    setSearch,
    setSort,
  } = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'id',
    sortOrder: 'desc',
  });

  // State: Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedForEdit, setSelectedForEdit] =
    useState<AccountBudgetTransfer | null>(null);
  const [selectedForDetail, setSelectedForDetail] =
    useState<AccountBudgetTransfer | null>(null);

  // State: Confirmation Dialogs
  // State: Confirmation Dialogs
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    item: undefined,
    isBulk: false,
    hard: false,
  });
  const [restoreConfirm, setRestoreConfirm] = useState<RestoreConfirmState>({
    open: false,
    item: undefined,
  });

  // Fetch Data
  const queryFilters = useMemo(() => {
    const filters: {
      page: number;
      per_page: string;
      search?: string;
      transfer_year?: number;
      include_deleted?: boolean;
      only_deleted?: boolean;
      sort_by?: string;
      sort_order?: 'asc' | 'desc';
    } = {
      page,
      per_page: String(perPage),
      sort_by: sortBy,
      sort_order: sortOrder,
    };

    if (search) filters.search = search;
    if (transferYear) filters.transfer_year = transferYear;

    if (filterMode === 'deleted') {
      filters.only_deleted = true;
    } else if (filterMode === 'all') {
      filters.include_deleted = true;
    } else {
      filters.include_deleted = false;
    }

    return filters;
  }, [page, perPage, search, sortBy, sortOrder, transferYear, filterMode]);

  const {
    data: queryData,
    isLoading,
    refetch,
  } = useGetAllBudgetTransfers(queryFilters);

  const budgetTransferData = queryData?.data ?? [];
  const total = queryData?.total ?? 0;

  // Selection
  const { selectedItems, handleSelectionChange, clearSelection } =
    useSelection(budgetTransferData);

  // Mutations
  const softDeleteMutation = useSoftDeleteBudgetTransfer();
  const hardDeleteMutation = useHardDeleteBudgetTransfer();
  const bulkSoftDeleteMutation = useBulkSoftDeleteBudgetTransfers();
  const restoreMutation = useRestoreBudgetTransfer();

  // ============================================================================
  // CALLBACKS: CRUD Operations
  // ============================================================================

  const handleOpenCreate = useCallback(() => {
    setSelectedForEdit(null);
    setFormModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((item: AccountBudgetTransfer) => {
    setSelectedForEdit(item);
    setFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((item: AccountBudgetTransfer) => {
    setSelectedForDetail(item);
    setDetailModalOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setFormModalOpen(false);
    setSelectedForEdit(null);
    clearSelection();
  }, [clearSelection]);

  const handleCloseDetail = useCallback(() => {
    setDetailModalOpen(false);
    setSelectedForDetail(null);
  }, []);

  // ============================================================================
  // CALLBACKS: Delete
  // ============================================================================

  const handleDelete = useCallback(
    (item: AccountBudgetTransfer, hard = false) => {
      setDeleteConfirm({ open: true, item, isBulk: false, hard });
    },
    [],
  );

  const handleBulkDelete = useCallback(() => {
    if (selectedItems.length === 0) return;
    setDeleteConfirm({ open: true, isBulk: true });
  }, [selectedItems]);

  const handleConfirmDelete = useCallback(() => {
    if (deleteConfirm.isBulk) {
      const ids = selectedItems.map(item => item.id);
      bulkSoftDeleteMutation.mutate(ids, {
        onSuccess: () => {
          refetch();
        },
      });
      clearSelection();
    } else if (deleteConfirm.item) {
      if (deleteConfirm.hard) {
        hardDeleteMutation.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch();
          },
        });
      } else {
        softDeleteMutation.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch();
          },
        });
      }
    }
    setDeleteConfirm({ open: false, isBulk: false, hard: false });
  }, [
    deleteConfirm,
    selectedItems,
    bulkSoftDeleteMutation,
    hardDeleteMutation,
    softDeleteMutation,
    clearSelection,
    refetch,
  ]);

  // ============================================================================
  // CALLBACKS: Restore
  // ============================================================================

  const handleRestore = useCallback((item: AccountBudgetTransfer) => {
    setRestoreConfirm({ open: true, item });
  }, []);

  const handleConfirmRestore = useCallback(() => {
    if (restoreConfirm.item) {
      restoreMutation.mutate(restoreConfirm.item.id, {
        onSuccess: () => {
          refetch();
        },
      });
    }
    setRestoreConfirm({ open: false });
  }, [restoreConfirm, restoreMutation, refetch]);

  // ============================================================================
  // RENDER
  // ============================================================================

  const isPending =
    softDeleteMutation.isPending ||
    bulkSoftDeleteMutation.isPending ||
    hardDeleteMutation.isPending ||
    restoreMutation.isPending;

  return (
    <>
      <BudgetTransferTable
        data={budgetTransferData}
        isLoading={isLoading}
        selectedItems={selectedItems}
        onSelectionChange={handleSelectionChange}
        onOpenCreate={handleOpenCreate}
        onOpenEdit={handleOpenEdit}
        onOpenDetail={handleOpenDetail}
        onDelete={handleDelete}
        onRestore={handleRestore}
        onBulkDelete={handleBulkDelete}
        filterMode={filterMode}
        onFilterModeChange={setFilterMode}
        transferYear={transferYear}
        onTransferYearChange={setTransferYear}
        serverPage={page}
        serverPageSize={perPage}
        serverTotalRecords={total}
        onServerPageChange={setPage}
        onServerPageSizeChange={setPerPage}
        onServerSearch={setSearch}
        onServerSortChange={setSort}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        state={deleteConfirm}
        onOpenChange={open => setDeleteConfirm(prev => ({ ...prev, open }))}
        selectedItems={selectedItems}
        onConfirm={handleConfirmDelete}
        isPending={isPending}
        t={t}
      />

      {/* Restore Confirmation Dialog */}
      <RestoreConfirmDialog
        state={restoreConfirm}
        onOpenChange={(open: boolean) =>
          setRestoreConfirm(prev => ({ ...prev, open }))
        }
        onConfirm={handleConfirmRestore}
        isPending={isPending}
        t={t}
      />

      {/* Form Modal - Create/Edit */}
      <BudgetTransferFormModal
        open={formModalOpen}
        onClose={handleCloseForm}
        budgetTransfer={selectedForEdit}
        onSuccess={() => refetch()}
      />

      {/* Detail Modal */}
      <BudgetTransferDetailModal
        open={detailModalOpen}
        onOpenChange={(open: boolean) => !open && handleCloseDetail()}
        budgetTransfer={selectedForDetail}
      />
    </>
  );
};

export default BudgetTransferTab;
