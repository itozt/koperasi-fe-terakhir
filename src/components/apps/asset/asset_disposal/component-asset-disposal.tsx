'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveRequestAssetDisposal } from '@/hooks/fixed_asset/asset_disposal/useApproveRequestAssetDisposal';
import { useDeleteAssetDisposal } from '@/hooks/fixed_asset/asset_disposal/useDeleteAssetDisposal';
import { useGetAllAssetDisposal } from '@/hooks/fixed_asset/asset_disposal/useGetAllAssetDisposal';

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
import DisposalTable from './_components/disposal-table';
import { FormModal } from './_components/modals/FormModal';

// ============================================================================
// TYPES
// ============================================================================

interface PaginationState {
  page: number;
  perPage: number;
  search: string;
  sortBy: string;
  sortOrder: string;
}

interface DeleteConfirmState {
  open: boolean;
  id?: string | number | null;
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
      setSort: (sortBy: string, sortOrder: string) =>
        setState(prev => ({ ...prev, sortBy, sortOrder })),
    }),
    [],
  );

  return { ...state, ...handlers };
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const ComponentAssetDisposal = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Pagination State
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'pkid',
    sortOrder: 'asc',
  });

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | number | null>(null);
  const [detailId, setDetailId] = useState<string | number | null>(null);

  // Delete State
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    id: null,
  });

  // Data Fetching
  const { data: response, isLoading } = useGetAllAssetDisposal(
    pagination.page,
    pagination.perPage,
    pagination.search,
    pagination.sortBy,
    pagination.sortOrder,
  );
  const data = useMemo(() => response?.data ?? [], [response]);

  // API Mutations
  const { mutate: deleteDisposal } = useDeleteAssetDisposal();
  const { mutate: approveDisposal } = useApproveRequestAssetDisposal();

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleCreate = useCallback(() => {
    setEditId(null);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((id: string | number) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: string | number) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: string | number, name: string) => {
    setDeleteConfirm({ open: true, id, name });
  }, []);

  const handleApprove = useCallback(
    (id: string | number) => {
      approveDisposal(Number(id), {
        onSuccess: () => {
          toast.success(
            t('asset_disposal_item.approved_successfully') ||
              t('success.approved'),
          );
          queryClient.invalidateQueries({ queryKey: ['listAssetDisposal'] });
        },
        onError: () => {
          toast.error(
            t('asset_disposal_item.approve_failed') ||
              t('error.approve_failed'),
          );
        },
      });
    },
    [approveDisposal, queryClient, t],
  );

  const confirmDelete = useCallback(() => {
    if (deleteConfirm.id) {
      deleteDisposal(Number(deleteConfirm.id), {
        onSuccess: () => {
          toast.success(
            t('asset_disposal_item.deleted_successfully') ||
              t('success.deleted'),
          );
          setDeleteConfirm({ open: false, id: null });
          queryClient.invalidateQueries({ queryKey: ['listAssetDisposal'] });
        },
        onError: () => {
          toast.error(
            t('asset_disposal_item.delete_failed') || t('error.delete_failed'),
          );
        },
      });
    }
  }, [deleteConfirm.id, deleteDisposal, queryClient, t]);

  const handleFormSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listAssetDisposal'] });
  }, [queryClient]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('title') || 'Title',
      t('disposal_date') || 'Disposal Date',
      t('disposal_method') || 'Method',
      t('disposal_reason') || 'Reason',
      t('status') || 'Status',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map((row: Record<string, unknown>) => [
        (row.title as string) ?? '',
        (row.disposal_date as string) ?? '',
        (row.disposal_method as string) ?? '',
        (row.disposal_reason as string) ?? '',
        (row.status as string) ?? '',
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
        title={t('asset_disposal_item.title')}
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
            {t('asset_disposal_item.title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='disposal-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Disposal') && (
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
        <DisposalTable
          data={data}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onApprove={handleApprove}
          onView={handleOpenDetail}
          page={pagination.page}
          perPage={pagination.perPage}
          onPageChange={pagination.setPage}
          onPerPageChange={pagination.setPerPage}
          onSearch={pagination.setSearch}
          onSortChange={pagination.setSort}
          meta={response?.meta}
          canUpdate={getCanUpdateAllByRouter('Asset Disposal')}
          canDelete={getCanDeleteAllByRouter('Asset Disposal')}
          canApprove={getCanUpdateAllByRouter('Asset Disposal')}
        />
      </div>

      {/* Modals */}
      <FormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        editId={editId}
        onSuccess={handleFormSuccess}
      />

      <DetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />

      {/* Delete Confirmation Dialog */}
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
    </div>
  );
};

export default ComponentAssetDisposal;
// End of component
