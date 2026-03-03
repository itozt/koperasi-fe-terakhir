'use client';

import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';
import { useGetAllAssetCategory } from '@/hooks/fixed_asset/asset_category/useGetAllAssetCategory';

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

import CategoryTable from './_components/category-table';
import { DetailModal } from './_components/modals/DetailModal';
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
  id?: string | number;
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

export const ComponentAssetCategory = () => {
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
  });

  // Data Fetching
  const { data: response, isLoading } = useGetAllAssetCategory(
    pagination.page,
    pagination.perPage,
    pagination.search,
    pagination.sortBy,
    pagination.sortOrder,
  );
  const data = useMemo(() => response?.data ?? [], [response]);

  // API Mutations
  const { mutate: deleteCategory } = useDeleteAssetCategory();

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

  const confirmDelete = useCallback(() => {
    if (deleteConfirm.id) {
      deleteCategory(deleteConfirm.id, {
        onSuccess: () => {
          toast.success(t('asset_category.deleted_successfully'));
          setDeleteConfirm({ open: false });
          queryClient.invalidateQueries({
            queryKey: ['listAssetCategory'],
          });
        },
        onError: () => {
          toast.error(t('asset_category.delete_failed'));
        },
      });
    }
  }, [deleteConfirm.id, deleteCategory, t, queryClient]);

  const handleFormSuccess = useCallback(() => {
    queryClient.invalidateQueries({
      queryKey: ['listAssetCategory'],
    });
  }, [queryClient]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('asset_category.category_code') || 'Code',
      t('asset_category.category_name') || 'Name',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      data.map(row => [
        row.category_code ?? row.id ?? '',
        row.name ?? row.category_name ?? '',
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
        title={t('asset_category.title')}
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
            {t('asset_category.title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='kategori-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            {getCanCreateAllByRouter('Asset Category') && (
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
        <CategoryTable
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
          onSortChange={pagination.setSort}
          meta={response?.meta}
          canUpdate={getCanUpdateAllByRouter('Asset Category')}
          canDelete={getCanDeleteAllByRouter('Asset Category')}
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

export default ComponentAssetCategory;
