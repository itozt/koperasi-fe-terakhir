'use client';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveRequestAssetMaintenance } from '@/hooks/fixed_asset/asset_maintenance/useApproveRequestAssetMaintenance';
import { useDeleteAssetMaintenance } from '@/hooks/fixed_asset/asset_maintenance/useDeleteAssetMaintenance';
import { useForceUnmaintenance } from '@/hooks/fixed_asset/asset_maintenance/useForceUnmaintenance';
import { useGetAllAssetMaintenance } from '@/hooks/fixed_asset/asset_maintenance/useGetAllAssetMaintenance';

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

import MaintenanceTable from './_components/maintenance-table';
import { DetailModal } from './_components/modals/DetailModal';
import { FormModal } from './_components/modals/FormModal';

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
  action?: 'delete' | 'approve' | 'force-unmaintenance';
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

export const ComponentAssetMaintenance = () => {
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
  const { data: response, isLoading } = useGetAllAssetMaintenance(
    pagination.page,
    pagination.perPage,
    pagination.search,
  );

  const data = useMemo(() => response?.data ?? [], [response]);

  // API Mutations
  const { mutate: deleteMaintenance } = useDeleteAssetMaintenance();
  const { mutate: approveMaintenance } = useApproveRequestAssetMaintenance();
  const { mutate: forceUnmaintenance } = useForceUnmaintenance();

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
    setDeleteConfirm({ open: true, id, name, action: 'delete' });
  }, []);

  const handleApprove = useCallback((id: number | string, name?: string) => {
    setDeleteConfirm({ open: true, id, name, action: 'approve' });
  }, []);

  const handleForceUnmaintenance = useCallback(
    (id: number | string, name?: string) => {
      setDeleteConfirm({ open: true, id, name, action: 'force-unmaintenance' });
    },
    [],
  );

  const confirmAction = useCallback(() => {
    if (!deleteConfirm.id) return;

    if (deleteConfirm.action === 'approve') {
      approveMaintenance(Number(deleteConfirm.id), {
        onSuccess: () => {
          toast.success(t('approved_successfully') || t('success.approved'));
          setDeleteConfirm({ open: false, id: null });
          queryClient.invalidateQueries({ queryKey: ['listAssetMaintenance'] });
        },
        onError: () => {
          toast.error(t('approve_failed'));
        },
      });
    } else if (deleteConfirm.action === 'force-unmaintenance') {
      forceUnmaintenance(Number(deleteConfirm.id), {
        onSuccess: () => {
          toast.success(
            t('asset_unmaintenance_forced') ||
              'Asset unmaintenance forced successfully',
          );
          setDeleteConfirm({ open: false, id: null });
          queryClient.invalidateQueries({ queryKey: ['listAssetMaintenance'] });
        },
        onError: () => {
          toast.error(
            t('failed_to_force_unmaintenance') ||
              'Failed to force unmaintenance',
          );
        },
      });
    } else {
      deleteMaintenance(Number(deleteConfirm.id), {
        onSuccess: () => {
          toast.success(t('deleted_successfully') || t('success.deleted'));
          setDeleteConfirm({ open: false, id: null });
          queryClient.invalidateQueries({ queryKey: ['listAssetMaintenance'] });
        },
        onError: () => {
          toast.error(t('error.delete_failed'));
        },
      });
    }
  }, [
    deleteConfirm.id,
    deleteConfirm.action,
    deleteMaintenance,
    approveMaintenance,
    forceUnmaintenance,
    queryClient,
    t,
  ]);

  const handleOpenDetail = useCallback((id: number | string) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleFormSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listAssetMaintenance'] });
  }, [queryClient]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('title') || 'Title',
      t('start_date') || 'Start Date',
      t('finish_date') || 'Finish Date',
      t('maintenance_type') || 'Type',
      t('maintenance_cost') || 'Cost',
      t('status') || 'Status',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map((row: Record<string, unknown>) => [
        (row.title as string) ?? '',
        (row.start_date as string) ?? '',
        (row.finish_date as string) ?? '',
        (row.maintenance_type as string) ?? '',
        (row.maintenance_cost as string) ?? '',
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
        title={t('asset_maintenance_title')}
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
            {t('asset_maintenance_title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='pemeliharaan-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Maintenance') && (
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
        <MaintenanceTable
          data={data}
          isLoading={isLoading}
          onEdit={handleEdit}
          onView={handleOpenDetail}
          onDelete={handleDelete}
          onApprove={handleApprove}
          onForceUnmaintenance={handleForceUnmaintenance}
          page={pagination.page}
          perPage={pagination.perPage}
          onPageChange={pagination.setPage}
          onPerPageChange={pagination.setPerPage}
          onSearch={pagination.setSearch}
          meta={response?.meta}
          canUpdate={getCanUpdateAllByRouter('Asset Maintenance')}
          canDelete={getCanDeleteAllByRouter('Asset Maintenance')}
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
            <AlertDialogTitle>
              {deleteConfirm.action === 'approve'
                ? t('confirm_approve')
                : deleteConfirm.action === 'force-unmaintenance'
                  ? t('confirm_force_unmaintenance') || 'Force Unmaintenance'
                  : t('confirm_delete')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirm.action === 'approve' ? (
                <Trans
                  i18nKey='confirm_approve_single'
                  values={{ name: deleteConfirm.name || 'data' }}
                  components={{ b: <b /> }}
                />
              ) : deleteConfirm.action === 'force-unmaintenance' ? (
                <Trans
                  i18nKey='confirm_force_unmaintenance_single'
                  defaultValue='Are you sure you want to force unmaintenance for <b>{name}</b>? The asset status will be changed to active immediately.'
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
              onClick={confirmAction}
              className={
                deleteConfirm.action === 'approve'
                  ? 'bg-[var(--true-bool)] hover:brightness-110 text-white'
                  : deleteConfirm.action === 'force-unmaintenance'
                    ? 'kop-btn kop-btn-danger'
                    : 'kop-btn kop-btn-danger'
              }
            >
              {deleteConfirm.action === 'approve'
                ? t('approve')
                : deleteConfirm.action === 'force-unmaintenance'
                  ? t('force_unmaintenance') || 'Force Unmaintenance'
                  : t('delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ComponentAssetMaintenance;
