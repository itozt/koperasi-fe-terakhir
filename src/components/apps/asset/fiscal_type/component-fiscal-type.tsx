'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteFiscalType } from '@/hooks/fixed_asset/fiscal_type/useDeleteFiscalType';
import { useGetAllFiscalType } from '@/hooks/fixed_asset/fiscal_type/useGetAllFiscalType';

import DownloadDropdown from '@/components/kop-ui/DownloadDropdown';
import ReportPanel from '@/components/kop-ui/ReportPanel';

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

import FiscalTypeTable from './_components/fiscal-type-table';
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
  id?: number;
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

const ComponentFiscalType: React.FC = () => {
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
  const [editId, setEditId] = useState<number | null>(null);
  const [detailId, setDetailId] = useState<number | null>(null);

  // Delete State
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState>({
    open: false,
  });

  // Data Fetching
  const { data: response, isLoading } = useGetAllFiscalType(
    pagination.page,
    pagination.perPage,
    pagination.search,
  );
  const data = useMemo(() => response?.data ?? [], [response]);

  // API Mutations
  const { mutate: deleteFiscalType } = useDeleteFiscalType();

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleCreate = useCallback(() => {
    setEditId(null);
    setIsFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((id: number) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: number) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: number, name: string) => {
    setDeleteConfirm({ open: true, id, name });
  }, []);

  const confirmDelete = useCallback(() => {
    if (deleteConfirm.id) {
      deleteFiscalType(deleteConfirm.id, {
        onSuccess: () => {
          toast.success(t('fiscal_type.deleted_successfully'));
          setDeleteConfirm({ open: false });
          queryClient.invalidateQueries({ queryKey: ['listFiscalType'] });
        },
        onError: () => {
          toast.error(t('fiscal_type.delete_failed'));
        },
      });
    }
  }, [deleteConfirm.id, deleteFiscalType, t, queryClient]);

  const handleFormSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['listFiscalType'] });
  }, [queryClient]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('fiscal_type.fiscal_type_name') || 'Name',
      t('estimated_life') || 'Estimated Life',
      t('depreciation_method') || 'Method',
      t('depreciation_rate') || 'Rate',
      t('description') || 'Description',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map((row: { name: string; estimated_life: number; depreciation_method: string; depreciation_rate: number; description?: string }) => [
        row.name ?? '',
        row.estimated_life ?? '',
        row.depreciation_method ?? '',
        row.depreciation_rate ?? '',
        row.description ?? '',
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
        title={t('fiscal_type.title')}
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
            {t('fiscal_type.title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='tipe-fiskal'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Fiscal Type') && (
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
        <FiscalTypeTable
          data={data}
          isLoading={isLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleOpenDetail}
          page={pagination.page}
          perPage={pagination.perPage}
          onPageChange={pagination.setPage}
          onPerPageChange={pagination.setPerPage}
          onSearch={pagination.setSearch}
          canUpdate={getCanUpdateAllByRouter('Asset Fiscal Type')}
          canDelete={getCanDeleteAllByRouter('Asset Fiscal Type')}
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
          if (!open) setDeleteConfirm({ ...deleteConfirm, open: false });
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>{t('confirm_delete')}</AlertDialogTitle>
          <AlertDialogDescription>
            <Trans
              i18nKey='confirm_delete_permanently_single'
              values={{ name: deleteConfirm.name || 'data' }}
              components={{ b: <b /> }}
            />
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

export default ComponentFiscalType;
