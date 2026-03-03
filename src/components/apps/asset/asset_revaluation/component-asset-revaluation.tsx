'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveAssetRevaluation } from '@/hooks/fixed_asset/asset_revaluation/useApproveAssetRevaluation';
import { useDeleteAssetRevaluation } from '@/hooks/fixed_asset/asset_revaluation/useDeleteAssetRevaluation';
import { useGetAllAssetRevaluation } from '@/hooks/fixed_asset/asset_revaluation/useGetAllAssetRevaluation';

import DownloadDropdown from '@/components/kop-ui/DownloadDropdown';
import ReportPanel from '@/components/kop-ui/ReportPanel';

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

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';

import { DetailModal } from './_components/modals/DetailModal';
import { FormModal } from './_components/modals/FormModal';
import RevaluationTable, {
  RevaluationData,
} from './_components/revaluation-table';

// ============================================================================
// TYPES
// ============================================================================

interface PaginationState {
  page: number;
  perPage: number;
  search: string;
}

interface DeleteConfirmState {
  open: boolean;
  id?: number | string | null;
  name?: string;
}

interface ApproveConfirmState {
  open: boolean;
  id?: number | string | null;
  name?: string;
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
    }),
    [],
  );

  return { ...state, ...handlers };
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const ComponentAssetRevaluation = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Pagination State
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
  });

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | string | undefined>();
  const [detailId, setDetailId] = useState<number | string | undefined>();

  // Delete State
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    id: null,
  });

  // Approve State
  const [approveConfirm, setApproveConfirm] = useState<ApproveConfirmState>({
    open: false,
    id: null,
  });

  // Data Fetching
  const { data: response, isLoading } = useGetAllAssetRevaluation(
    pagination.page,
    pagination.perPage,
    pagination.search,
  );

  const data: RevaluationData[] = useMemo(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    () => (response?.data as any) ?? [],
    [response],
  );

  // API Mutations
  const { mutate: deleteRevaluation } = useDeleteAssetRevaluation();
  const { mutate: approveRevaluation } = useApproveAssetRevaluation();

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleCreate = useCallback(() => {
    setEditId(undefined);
    setIsFormModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: number | string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: number | string, name?: string) => {
    setDeleteConfirm({ open: true, id, name });
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deleteConfirm.id) return;

    deleteRevaluation(Number(deleteConfirm.id), {
      onSuccess: () => {
        toast.success(
          t('asset_revaluation_deleted_successfully') || t('success.deleted'),
        );
        setDeleteConfirm({ open: false, id: null });
        queryClient.invalidateQueries({ queryKey: ['listAssetRevaluation'] });
      },
      onError: () => {
        toast.error(t('delete_failed'));
      },
    });
  }, [deleteConfirm.id, deleteRevaluation, queryClient, t]);

  const handleOpenDetail = useCallback((id: number | string) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleApprove = useCallback((id: number | string, name?: string) => {
    setApproveConfirm({ open: true, id, name });
  }, []);

  const confirmApprove = useCallback(() => {
    if (!approveConfirm.id) return;

    approveRevaluation(Number(approveConfirm.id), {
      onSuccess: () => {
        toast.success(
          t('asset_revaluation_approved_successfully') ||
            t('success.approved') ||
            'Approved successfully',
        );
        setApproveConfirm({ open: false, id: null });
        queryClient.invalidateQueries({ queryKey: ['listAssetRevaluation'] });
      },
      onError: (err: unknown) => {
        const error = err as { response?: { data?: { message?: string } } };
        toast.error(
          error?.response?.data?.message ||
            t('approve_failed') ||
            'Approval failed',
        );
      },
    });
  }, [approveConfirm.id, approveRevaluation, queryClient, t]);

  const handleFormSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listAssetRevaluation'] });
  }, [queryClient]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('asset_revaluation_title') || 'Title',
      t('asset_name') || 'Asset',
      t('asset_revaluation_date') || 'Date',
      t('asset_revaluation_new_book_value') || 'Amount',
      t('status') || 'Status',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map((row: RevaluationData) => [
        row.title ?? '',
        row.asset?.name ?? '',
        row.revaluation_date ?? '',
        row.revaluation_amount ?? '',
        row.status ?? '',
      ]),
    [data],
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className='p-2 md:p-3 space-y-2'>
      {/* Report Panel */}
      <ReportPanel
        title={t('asset_revaluation_title')}
        items={[
          {
            label: t('common.total') || 'Total',
            value: response?.meta?.total ?? data.length,
            color: 'var(--subjudul-laporan-blue)',
          },
        ]}
      />

      {/* Table Section */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        {/* Toolbar */}
        <div className='flex items-center justify-between gap-3'>
          <div className='text-lg font-semibold text-font-teks-tebal whitespace-nowrap'>
            {t('asset_revaluation_title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='penilaian-ulang-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Revaluation') && (
              <Button
                onClick={handleCreate}
                className='kop-btn kop-btn-primary'
              >
                {t('add_data')}
              </Button>
            )}
          </div>
        </div>

        {/* Table */}
        <RevaluationTable
          data={data}
          isLoading={isLoading}
          onEdit={handleEdit}
          onView={handleOpenDetail}
          onDelete={handleDelete}
          onApprove={handleApprove}
          page={pagination.page}
          perPage={pagination.perPage}
          onPageChange={pagination.setPage}
          onPerPageChange={pagination.setPerPage}
          onSearch={pagination.setSearch}
          meta={response?.meta}
          canUpdate={getCanUpdateAllByRouter('Asset Revaluation')}
          canDelete={getCanDeleteAllByRouter('Asset Revaluation')}
        />
      </div>

      {/* Modals */}
      <FormModal
        isOpen={isFormModalOpen}
        onOpenChange={open => {
          setIsFormModalOpen(open);
          if (!open) setEditId(undefined);
        }}
        editId={editId}
        onSuccess={handleFormSuccess}
      />

      <DetailModal
        isOpen={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />

      {/* Confirmation Dialog */}
      <AlertDialog
        open={deleteConfirm.open}
        onOpenChange={open => {
          if (!open) setDeleteConfirm(prev => ({ ...prev, open: false }));
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirm_delete')}</AlertDialogTitle>
            <AlertDialogDescription>
              <Trans
                i18nKey='confirm_delete_permanently_single'
                values={{ name: deleteConfirm.name || 'data' }}
                components={{ b: <b /> }}
              />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className='kop-btn kop-btn-danger'
            >
              {t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Approval Confirmation Dialog */}
      <AlertDialog
        open={approveConfirm.open}
        onOpenChange={open => {
          if (!open) setApproveConfirm(prev => ({ ...prev, open: false }));
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('confirm_approve') || 'Confirm Approval'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('confirm_approve_description', {
                name: approveConfirm.name || 'this revaluation',
              }) ||
                `Are you sure you want to approve "${approveConfirm.name}"? This will update the asset's book value and create journal entries.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmApprove}
              className='bg-[var(--true-bool)] hover:brightness-110 text-white'
            >
              {t('approve') || 'Approve'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ComponentAssetRevaluation;
