'use client';

import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveRequestAssetTransfer } from '@/hooks/fixed_asset/asset_transfer/useApproveRequestAssetTransfer';
import { useDeleteAssetTransfer } from '@/hooks/fixed_asset/asset_transfer/useDeleteAssetTransfer';
import { useGetAllAssetTransfer } from '@/hooks/fixed_asset/asset_transfer/useGetAllAssetTransfer';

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
import TransferTable from './_components/transfer-table';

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
  action?: 'delete' | 'approve';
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

export const ComponentAssetTransfer = () => {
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

  // Data Fetching
  const { data: response, isLoading } = useGetAllAssetTransfer(
    pagination.page,
    pagination.perPage,
    pagination.search,
  );

  const data = useMemo(() => response?.data ?? [], [response]);

  // API Mutations
  const { mutate: deleteTransfer } = useDeleteAssetTransfer();
  const { mutate: approveTransfer } = useApproveRequestAssetTransfer();

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleCreate = useCallback(() => {
    setEditId(undefined);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((id: number | string) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: number | string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: number | string, name?: string) => {
    setDeleteConfirm({ open: true, id: Number(id), name, action: 'delete' });
  }, []);

  const handleApprove = useCallback((id: number | string, name?: string) => {
    setDeleteConfirm({ open: true, id: Number(id), name, action: 'approve' });
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deleteConfirm.id) return;

    if (deleteConfirm.action === 'approve') {
      approveTransfer(Number(deleteConfirm.id), {
        onSuccess: () => {
          toast.success(t('asset_transfer_item.approved_successfully'));
          setDeleteConfirm({ open: false, id: null });
          queryClient.invalidateQueries({ queryKey: ['listAssetTransfer'] });
        },
        onError: () => {
          toast.error(t('approve_failed'));
        },
      });
    } else {
      deleteTransfer(Number(deleteConfirm.id), {
        onSuccess: () => {
          toast.success(t('asset_transfer_item.deleted_successfully'));
          setDeleteConfirm({ open: false, id: null });
          queryClient.invalidateQueries({ queryKey: ['listAssetTransfer'] });
        },
        onError: () => {
          toast.error(t('error.delete_failed'));
        },
      });
    }
  }, [
    deleteConfirm.id,
    deleteConfirm.action,
    deleteTransfer,
    approveTransfer,
    queryClient,
    t,
  ]);

  const handleFormSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listAssetTransfer'] });
  }, [queryClient]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('asset.asset_code') || 'Code',
      t('asset.asset_name') || 'Name',
      t('asset_transfer_item.from_department') || 'From',
      t('asset_transfer_item.to_department') || 'To',
      t('asset_transfer_item.transfer_date') || 'Date',
      t('status') || 'Status',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map((row: Record<string, unknown>) => [
        (row.asset_code as string) ?? '',
        (row.asset_name as string) ?? '',
        (row.from_department as string) ?? '',
        (row.to_department as string) ?? '',
        (row.transfer_date as string) ?? '',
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
        title={t('asset_transfer_item.title')}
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
            {t('asset_transfer_item.title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='transfer-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Transfer') && (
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
        <TransferTable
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
          meta={response?.meta}
          canUpdate={getCanUpdateAllByRouter('Asset Transfer')}
          canDelete={getCanDeleteAllByRouter('Asset Transfer')}
        />
      </div>

      <FormModal
        open={isFormModalOpen}
        onOpenChange={open => {
          setIsFormModalOpen(open);
          if (!open) setEditId(undefined);
        }}
        editId={editId}
        onSuccess={handleFormSuccess}
      />

      <DetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />

      <AlertDialog
        open={deleteConfirm.open}
        onOpenChange={open => {
          if (!open) setDeleteConfirm(prev => ({ ...prev, open: false }));
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteConfirm.action === 'approve'
                ? t('confirm_approve')
                : t('confirm_delete')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirm.action === 'approve' ? (
                <Trans
                  i18nKey='confirm_approve_single'
                  values={{ name: deleteConfirm.name || 'data' }}
                  components={{ b: <b /> }}
                />
              ) : (
                <Trans
                  i18nKey='confirm_delete_permanently_single'
                  values={{ name: deleteConfirm.name || 'data' }}
                  components={{ b: <b /> }}
                />
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className={
                deleteConfirm.action === 'approve'
                  ? 'bg-[var(--true-bool)] hover:brightness-110 text-white'
                  : 'kop-btn kop-btn-danger'
              }
            >
              {deleteConfirm.action === 'approve' ? t('approve') : t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ComponentAssetTransfer;
