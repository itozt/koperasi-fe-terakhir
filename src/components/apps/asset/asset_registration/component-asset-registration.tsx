'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveRequestAsset } from '@/hooks/fixed_asset/asset_registration/useApproveRequestAsset';
import { useDeleteAsset } from '@/hooks/fixed_asset/asset_registration/useDeleteAsset';
import { useGetAllAsset } from '@/hooks/fixed_asset/asset_registration/useGetAllAsset';

import DownloadDropdown from '@/components/kop-ui/DownloadDropdown';
import ReportPanel from '@/components/kop-ui/ReportPanel';

import DetailModal from '@/components/apps/asset/asset_registration/_components/modals/DetailModal';
import FormModal from '@/components/apps/asset/asset_registration/_components/modals/FormModal';
import RegistrationTable from '@/components/apps/asset/asset_registration/_components/registration-table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';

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
  id?: number;
  hard: boolean;
  isBulk: boolean;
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
// MAIN COMPONENT
// ============================================================================

const ComponentAssetRegistration: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Pagination State
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'id',
    sortOrder: 'asc',
  });

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  // Delete/Approve States
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
    hard: false,
    isBulk: false,
  });

  // Filter Mode
  const [_filterMode, _setFilterMode] = useState<'active' | 'all' | 'deleted'>(
    'active',
  );

  // Data Fetching
  const { data: response, isLoading } = useGetAllAsset(
    pagination.page,
    pagination.perPage,
    pagination.search,
  );
  const data = useMemo(() => response?.data ?? [], [response]);

  // API Mutations
  const { mutate: deleteAsset } = useDeleteAsset();
  const { mutate: approveAsset } = useApproveRequestAsset();

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleCreate = useCallback(() => {
    setEditId(null);
    setIsFormModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: number) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: number) => {
    setDeleteConfirm({ open: true, id, hard: false, isBulk: false });
  }, []);

  const handleApprove = useCallback(
    (id: number) => {
      approveAsset(id, {
        onSuccess: () => {
          toast.success(t('asset_approved_successfully'));
          queryClient.invalidateQueries({ queryKey: ['listAsset'] });
        },
        onError: () => {
          toast.error(t('failed_to_approve_asset'));
        },
      });
    },
    [approveAsset, t, queryClient],
  );

  const confirmDelete = useCallback(() => {
    if (deleteConfirm.id) {
      deleteAsset(deleteConfirm.id, {
        onSuccess: () => {
          toast.success(t('asset_deleted_successfully'));
          setDeleteConfirm({ open: false, hard: false, isBulk: false });
          queryClient.invalidateQueries({ queryKey: ['listAsset'] });
        },
        onError: () => {
          toast.error(t('failed_to_delete_asset'));
        },
      });
    }
  }, [deleteConfirm.id, deleteAsset, t, queryClient]);

  const handleOpenDetail = useCallback((id: number) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('code') || 'Code',
      t('name') || 'Name',
      t('type') || 'Type',
      t('purchase_date') || 'Purchase Date',
      t('status') || 'Status',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map((row: Record<string, unknown>) => [
        (row.code_of_asset as string) ?? '',
        (row.name as string) ?? '',
        (row.type_of_asset as string) ?? '',
        (row.purchase_date as string) ?? '',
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
        title={t('asset_registration')}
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
            {t('asset_registration')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='penambahan-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Additional') && (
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
        <RegistrationTable
          data={data}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onApprove={handleApprove}
          onOpenDetail={handleOpenDetail}
          page={pagination.page}
          perPage={pagination.perPage}
          onPageChange={pagination.setPage}
          onPerPageChange={pagination.setPerPage}
          onSearch={pagination.setSearch}
          canUpdate={getCanUpdateAllByRouter('Asset Additional')}
          canDelete={getCanDeleteAllByRouter('Asset Additional')}
        />
      </div>

      {/* Modals */}
      <FormModal
        open={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        editId={editId}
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
          if (!open) setDeleteConfirm({ ...deleteConfirm, open: false });
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>{t('confirm_delete')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t('are_you_sure_delete_asset')}
          </AlertDialogDescription>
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

export default ComponentAssetRegistration;
