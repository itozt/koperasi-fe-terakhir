'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trans } from 'react-i18next';
import { toast } from 'sonner';

import type {
  PeriodEnd,
  PeriodEndQueryParams,
} from '@/hooks/general_ledger/new/period_end/types';
import { useGetAllPeriodEnds } from '@/hooks/general_ledger/new/period_end/useGetAllPeriodEnds';
import { useRestorePeriodEnd } from '@/hooks/general_ledger/new/period_end/useRestorePeriodEnd';
import { useSoftDeletePeriodEnd } from '@/hooks/general_ledger/new/period_end/useSoftDeletePeriodEnd';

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

import PeriodEndDetailModal from './modals/PeriodEndDetailModal';
import PeriodEndFormModal from './modals/PeriodEndFormModal';
import PeriodEndTable from './period-end-table';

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
  item?: PeriodEnd;
}

interface RestoreConfirmState {
  open: boolean;
  item?: PeriodEnd;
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
    <AlertDialog open={state.open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
            {t('confirm_delete')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <span className='text-sm text-stone-700 dark:text-stone-300'>
              {state.item && (
                <Trans
                  i18nKey='delete_period_end_confirmation'
                  values={{ period: state.item.transaction_number }}
                  components={{ strong: <strong /> }}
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
            onClick={onConfirm}
            disabled={isPending}
            className='border-2 border-red-700 bg-gradient-to-r from-red-600 to-red-700 font-bold shadow-md hover:from-red-700 hover:to-red-800'
          >
            {isPending ? t('deleting') : t('delete')}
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
    <AlertDialog open={state.open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className='text-stone-900 dark:text-stone-100'>
            {t('restore_question')}
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <span className='text-sm text-stone-700 dark:text-stone-300'>
              {state.item && (
                <Trans
                  i18nKey='restore_period_end_confirmation'
                  values={{ period: state.item.transaction_number }}
                  components={{ strong: <strong /> }}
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
            onClick={onConfirm}
            disabled={isPending}
            className='border-2 border-green-700 bg-gradient-to-r from-green-600 to-green-700 font-bold shadow-md hover:from-green-700 hover:to-green-800'
          >
            {isPending ? t('restoring') : t('restore')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const ComponentPeriodEnd: React.FC = () => {
  const { t } = useTranslation();

  // Pagination state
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
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  // Filter state
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'deleted'>(
    'all',
  );

  // Modal states
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  // Confirm dialog states
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
  });
  const [restoreConfirm, setRestoreConfirm] = useState<RestoreConfirmState>({
    open: false,
  });

  // Calculate API params
  const apiParams = useMemo(() => {
    const params: PeriodEndQueryParams = {
      page,
      limit: perPage,
      search,
      sort: sortBy,
      order: sortOrder,
    };

    if (filterMode === 'deleted') {
      params.only_deleted = true;
    } else if (filterMode === 'all') {
      params.include_deleted = true;
    } else {
      // active only (default)
      params.only_actve = true; // Fixed typo if type expects only_actve
    }
    return params;
  }, [page, perPage, search, sortBy, sortOrder, filterMode]);

  // Fetch data
  const { data: response, isLoading } = useGetAllPeriodEnds(apiParams);

  // Mutations
  const { mutate: deletePeriodEnd, isPending: isDeleting } =
    useSoftDeletePeriodEnd();
  const { mutate: restorePeriodEnd, isPending: isRestoring } =
    useRestorePeriodEnd();

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleOpenCreate = useCallback(() => {
    setFormOpen(true);
  }, []);

  const handleOpenDetail = useCallback((item: PeriodEnd) => {
    setDetailId(item.id);
    setDetailOpen(true);
  }, []);

  const handleDelete = useCallback((item: PeriodEnd) => {
    setDeleteConfirm({ open: true, item });
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deleteConfirm.item) return;

    deletePeriodEnd(deleteConfirm.item.id, {
      onSuccess: () => {
        toast.success(t('period_end_deleted'));
        setDeleteConfirm({ open: false });
      },
      onError: () => {
        toast.error(t('failed_to_delete_period_end'));
      },
    });
  }, [deleteConfirm.item, deletePeriodEnd, t]);

  const handleRestore = useCallback((item: PeriodEnd) => {
    setRestoreConfirm({ open: true, item });
  }, []);

  const handleConfirmRestore = useCallback(() => {
    if (!restoreConfirm.item) return;

    restorePeriodEnd(restoreConfirm.item.id, {
      onSuccess: () => {
        toast.success(t('period_end_restored'));
        setRestoreConfirm({ open: false });
      },
      onError: () => {
        toast.error(t('failed_to_restore_period_end'));
      },
    });
  }, [restoreConfirm.item, restorePeriodEnd, t]);

  const handleFormSuccess = useCallback(() => {
    setFormOpen(false);
  }, []);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <>
      {/* Page Header */}
      <div className='flex flex-col gap-6'>
        <div className='flex items-center justify-between border-l-4 border-orange-500 pl-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
              {t('end_of_month')}
            </h1>
            <p className='text-sm text-stone-500 dark:text-stone-400'>
              {t('period_end_description')}
            </p>
          </div>
        </div>

        {/* Table */}
        <PeriodEndTable
          data={response?.data || []} // Fixed access
          isLoading={isLoading}
          onOpenCreate={handleOpenCreate}
          onOpenDetail={handleOpenDetail}
          onDelete={handleDelete}
          onRestore={handleRestore}
          filterMode={filterMode}
          onFilterModeChange={setFilterMode}
          serverPage={page}
          serverPageSize={perPage}
          serverTotalRecords={response?.meta?.total || 0} // Fixed access
          onServerPageChange={setPage}
          onServerPageSizeChange={setPerPage}
          onServerSearch={setSearch}
          onServerSortChange={setSort}
          meta={response?.meta} // Fixed access
        />
      </div>

      {/* Form Modal */}
      <PeriodEndFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        onSuccess={handleFormSuccess}
      />

      {/* Detail Modal */}
      <PeriodEndDetailModal
        open={detailOpen}
        onOpenChange={setDetailOpen}
        id={detailId}
      />

      {/* Delete Confirm Dialog */}
      <DeleteConfirmDialog
        state={deleteConfirm}
        onOpenChange={open => setDeleteConfirm(prev => ({ ...prev, open }))}
        onConfirm={handleConfirmDelete}
        isPending={isDeleting}
        t={t}
      />

      {/* Restore Confirm Dialog */}
      <RestoreConfirmDialog
        state={restoreConfirm}
        onOpenChange={open => setRestoreConfirm(prev => ({ ...prev, open }))}
        onConfirm={handleConfirmRestore}
        isPending={isRestoring}
        t={t}
      />
    </>
  );
};

export default ComponentPeriodEnd;
