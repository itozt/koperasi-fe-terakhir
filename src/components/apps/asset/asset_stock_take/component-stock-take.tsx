'use client';

import { Plus } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveAssetStockTake } from '@/hooks/fixed_asset/asset_stock_take/useApproveAssetStockTake';
import { useDeleteAssetStockTake } from '@/hooks/fixed_asset/asset_stock_take/useDeleteAssetStockTake';
import { useGetAllAssetStockTake } from '@/hooks/fixed_asset/asset_stock_take/useGetAllAssetStockTake';
import { usePagination } from '@/hooks/fixed_asset/usePagination';

import DownloadDropdown from '@/components/kop-ui/DownloadDropdown';
import ReportPanel from '@/components/kop-ui/ReportPanel';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

import { DetailModal } from './_components/modals/DetailModal';
import { FormModal } from './_components/modals/FormModal';
import StockTakeTable from './_components/stock-take-table';

import { ApiError } from '@/types/api/core';

export const ComponentAssetStockTake = () => {
  const { t } = useTranslation();
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editId, setEditId] = useState<number>();
  const [detailId, setDetailId] = useState<number>();
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    id: number | null;
  }>({ isOpen: false, id: null });
  const [approveConfirm, setApproveConfirm] = useState<{
    isOpen: boolean;
    id: number | null;
  }>({ isOpen: false, id: null });

  const { page, perPage, search, setPage, setPerPage, setSearch } =
    usePagination();
  const {
    data: stockTakeData,
    isLoading,
    refetch,
  } = useGetAllAssetStockTake(page, perPage, search);
  const { mutate: deleteStockTake } = useDeleteAssetStockTake();
  const { mutate: approveStockTake } = useApproveAssetStockTake();

  const handleCreate = useCallback(() => {
    setEditId(undefined);
    setIsFormModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: number) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleView = useCallback((id: number) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: number) => {
    setDeleteConfirm({ isOpen: true, id });
  }, []);

  const handleApprove = useCallback((id: number) => {
    setApproveConfirm({ isOpen: true, id });
  }, []);

  const confirmDelete = useCallback(() => {
    if (deleteConfirm.id === null) return;
    deleteStockTake(deleteConfirm.id, {
      onSuccess: () => {
        toast.success(t('asset_stock_take.deleted_successfully'));
        refetch();
      },
      onError: (error: ApiError | unknown) => {
        toast.error((error as ApiError)?.message || t('error.delete_failed'));
      },
    });
    setDeleteConfirm({ isOpen: false, id: null });
  }, [deleteConfirm.id, deleteStockTake, refetch, t]);

  const confirmApprove = useCallback(() => {
    if (approveConfirm.id === null) return;
    approveStockTake(approveConfirm.id, {
      onSuccess: () => {
        toast.success(t('asset_stock_take.approved_successfully'));
        refetch();
      },
      onError: (error: ApiError | unknown) => {
        toast.error((error as ApiError)?.message || t('error.approve_failed'));
      },
    });
    setApproveConfirm({ isOpen: false, id: null });
  }, [approveConfirm.id, approveStockTake, refetch, t]);

  const handleFormSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('title') || 'Title',
      t('stock_take_date') || 'Date',
      t('stock_take_by') || 'By',
      t('condition_of_assets') || 'Condition',
      t('status') || 'Status',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      (stockTakeData?.data || []).map((row: Record<string, unknown>) => [
        (row.title as string) ?? '',
        (row.stock_take_date as string) ?? '',
        (row.stock_take_by as string) ?? '',
        (row.condition_of_assets as string) ?? '',
        (row.status as string) ?? '',
      ]),
    [stockTakeData],
  );

  return (
    <div className='p-2 md:p-3 space-y-2'>
      {/* Report Panel */}
      <ReportPanel
        title={t('asset_stock_take.title')}
        items={[
          {
            label: t('common.total') || 'Total',
            value: stockTakeData?.meta?.total || 0,
            color: 'var(--subjudul-laporan-blue)',
          },
        ]}
      />

      {/* Table Section */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        {/* Toolbar */}
        <div className='flex items-center justify-between gap-3'>
          <div className='text-lg font-semibold text-font-teks-tebal whitespace-nowrap'>
            {t('asset_stock_take.title')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='pengambilan-saham-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            <Button
              onClick={handleCreate}
              className='kop-btn kop-btn-primary'
            >
              {t('add_data')}
            </Button>
          </div>
        </div>

        {/* Table */}
        <StockTakeTable
          data={stockTakeData?.data || []}
          isLoading={isLoading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onApprove={handleApprove}
          refetch={refetch}
          page={page}
          perPage={perPage}
          onPageChange={setPage}
          onPerPageChange={setPerPage}
          onSearch={setSearch}
          totalRecords={stockTakeData?.meta?.total || 0}
        />
      </div>

      {/* Modals */}
      <FormModal
        isOpen={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        editId={editId ? String(editId) : undefined}
        onSuccess={handleFormSuccess}
      />

      <DetailModal
        isOpen={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId ? String(detailId) : undefined}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={deleteConfirm.isOpen}
        onOpenChange={open =>
          setDeleteConfirm({ ...deleteConfirm, isOpen: open })
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('confirm_delete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('this_action_cannot_be_undone')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className='flex justify-end gap-2'>
            <AlertDialogCancel disabled={isLoading}>
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={isLoading}
              className='kop-btn kop-btn-danger'
            >
              {t('delete')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Approve Confirmation */}
      <AlertDialog
        open={approveConfirm.isOpen}
        onOpenChange={open =>
          setApproveConfirm(prev => ({ ...prev, isOpen: open }))
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('approve_confirmation_title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('approve_confirmation_description')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className='flex justify-end gap-3 mt-4'>
            <AlertDialogCancel>
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmApprove}
              className='bg-[var(--true-bool)] hover:brightness-110 text-white border-none'
            >
              {t('approve')}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ComponentAssetStockTake;
