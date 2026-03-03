'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import {
  useHardDeleteBudgetTarget,
  useRestoreBudgetTarget,
  useSoftDeleteBudgetTarget,
} from '@/hooks/general_ledger/new/account_budget';
import type { AccountBudgetTarget } from '@/hooks/general_ledger/new/account_budget/types';
import { useGetAllBudgetTargets } from '@/hooks/general_ledger/new/account_budget/useGetAllBudgetTargets';

import BudgetTargetTable from '@/components/apps/general_ledger/budget_control/budget-target-table';
import { BudgetTargetDetailModal } from '@/components/apps/general_ledger/budget_control/modals/BudgetTargetDetailModal';
import BudgetTargetFormModal from '@/components/apps/general_ledger/budget_control/modals/BudgetTargetFormModal';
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
  item?: AccountBudgetTarget;
  hard: boolean;
}

interface RestoreConfirmState {
  open: boolean;
  item?: AccountBudgetTarget;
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

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DeleteDialogProps {
  state: DeleteConfirmState;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isPending: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
}

function DeleteConfirmDialog({
  state,
  onOpenChange,
  onConfirm,
  isPending,
  t,
}: DeleteDialogProps) {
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
            <span className='text-sm text-stone-700 dark:text-stone-300'>
              {state.hard ? (
                <Trans
                  i18nKey='confirm_delete_permanently_single_budget'
                  values={{
                    name: state.item?.analyst_name || state.item?.id,
                  }}
                  components={{ b: <b /> }}
                />
              ) : (
                <Trans
                  i18nKey='confirm_move_to_trash_single_budget'
                  values={{
                    name: state.item?.analyst_name || state.item?.id,
                  }}
                  components={{ b: <b /> }}
                />
              )}
            </span>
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
  onConfirm: () => void;
  isPending: boolean;
  t: (key: string, params?: Record<string, string | number>) => string;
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
            {t('restore_question')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <span className='text-sm text-stone-700 dark:text-stone-300'>
              <Trans
                i18nKey='confirm_restore_single_budget'
                values={{
                  name: state.item?.analyst_name || state.item?.id || '',
                }}
                components={{ b: <b /> }}
              />
            </span>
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

const BudgetTargetTab: React.FC = () => {
  const { t } = useTranslation();

  // State:  Pagination & Filters
  const [budgetYear, setBudgetYear] = useState<number | undefined>(
    new Date().getFullYear(),
  );
  const [budgetMonth, setBudgetMonth] = useState<number | undefined>(
    new Date().getMonth() + 1,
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
    useState<AccountBudgetTarget | null>(null);
  const [selectedForDetail, setSelectedForDetail] =
    useState<AccountBudgetTarget | null>(null);

  // State: Confirmation Dialogs
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    hard: false,
  });

  const [restoreConfirm, setRestoreConfirm] = useState<RestoreConfirmState>({
    open: false,
  });

  // Fetch Data
  const queryFilters = useMemo(() => {
    const filters: {
      page: number;
      per_page: string;
      search?: string;
      budget_year?: number;
      budget_month?: number;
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
    if (budgetYear) filters.budget_year = budgetYear;
    if (budgetMonth) filters.budget_month = budgetMonth;

    if (filterMode === 'deleted') {
      filters.only_deleted = true;
    } else if (filterMode === 'all') {
      filters.include_deleted = true;
    } else {
      filters.include_deleted = false;
    }

    return filters;
  }, [
    page,
    perPage,
    search,
    sortBy,
    sortOrder,
    budgetYear,
    budgetMonth,
    filterMode,
  ]);

  const {
    data: queryData,
    isLoading,
    refetch,
  } = useGetAllBudgetTargets(queryFilters);

  const budgetTargetData = queryData?.data ?? [];
  const total = queryData?.total ?? 0;

  // Mutations
  const softDeleteBudgetTarget = useSoftDeleteBudgetTarget();
  const hardDeleteBudgetTarget = useHardDeleteBudgetTarget();
  const restoreBudgetTarget = useRestoreBudgetTarget();

  // ============================================================================
  // CALLBACKS: CRUD Operations
  // ============================================================================

  const handleOpenCreate = useCallback(() => {
    setSelectedForEdit(null);
    setFormModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((item: AccountBudgetTarget) => {
    setSelectedForEdit(item);
    setFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((item: AccountBudgetTarget) => {
    setSelectedForDetail(item);
    setDetailModalOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setFormModalOpen(false);
    setSelectedForEdit(null);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailModalOpen(false);
    setSelectedForDetail(null);
  }, []);

  // ============================================================================
  // CALLBACKS: Delete
  // ============================================================================

  const handleDelete = useCallback(
    (item: AccountBudgetTarget, hard = false) => {
      setDeleteConfirm({ open: true, item, hard });
    },
    [],
  );

  const handleConfirmDelete = useCallback(() => {
    if (deleteConfirm.item) {
      if (deleteConfirm.hard) {
        hardDeleteBudgetTarget.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch();
          },
        });
      } else {
        softDeleteBudgetTarget.mutate(deleteConfirm.item.id, {
          onSuccess: () => {
            refetch();
          },
        });
      }
    }
    setDeleteConfirm({ open: false, hard: false });
  }, [deleteConfirm, hardDeleteBudgetTarget, softDeleteBudgetTarget, refetch]);

  // ============================================================================
  // CALLBACKS: Restore
  // ============================================================================

  const handleRestore = useCallback((item: AccountBudgetTarget) => {
    setRestoreConfirm({ open: true, item });
  }, []);

  const handleConfirmRestore = useCallback(() => {
    if (restoreConfirm.item) {
      restoreBudgetTarget.mutate(restoreConfirm.item.id, {
        onSuccess: () => {
          refetch();
        },
      });
    }
    setRestoreConfirm({ open: false });
  }, [restoreConfirm, restoreBudgetTarget, refetch]);

  // ============================================================================
  // RENDER
  // ============================================================================

  const isPending =
    softDeleteBudgetTarget.isPending ||
    hardDeleteBudgetTarget.isPending ||
    restoreBudgetTarget.isPending;

  return (
    <>
      <BudgetTargetTable
        data={budgetTargetData}
        isLoading={isLoading}
        onOpenCreate={handleOpenCreate}
        onOpenEdit={handleOpenEdit}
        onOpenDetail={handleOpenDetail}
        onDelete={handleDelete}
        onRestore={handleRestore}
        filterMode={filterMode}
        onFilterModeChange={setFilterMode}
        budgetYear={budgetYear}
        onBudgetYearChange={setBudgetYear}
        budgetMonth={budgetMonth}
        onBudgetMonthChange={setBudgetMonth}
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
        onConfirm={handleConfirmDelete}
        isPending={isPending}
        t={t}
      />

      {/* Restore Confirmation Dialog */}
      <RestoreConfirmDialog
        state={restoreConfirm}
        onOpenChange={open => setRestoreConfirm(prev => ({ ...prev, open }))}
        onConfirm={handleConfirmRestore}
        isPending={isPending}
        t={t}
      />

      {/* Form Modal - Create/Edit */}
      <BudgetTargetFormModal
        open={formModalOpen}
        onClose={handleCloseForm}
        budgetTarget={selectedForEdit}
        onSuccess={() => refetch()}
      />

      {/* Detail Modal */}
      <BudgetTargetDetailModal
        open={detailModalOpen}
        onOpenChange={(open: boolean) => !open && handleCloseDetail()}
        budgetTarget={selectedForDetail}
      />
    </>
  );
};

export default BudgetTargetTab;
