'use client';

import { Plus } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteAssetDepreciationType } from '@/hooks/fixed_asset/asset_depreciation_type/useDeleteAssetDepreciationType';
import { useGetAllAssetDepreciationType } from '@/hooks/fixed_asset/asset_depreciation_type/useGetAllAssetDepreciationType';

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

import DepreciationTypeTable from './_components/depreciation-type-table';
import { DetailModal } from './_components/modals/DetailModal';
import { FormModal } from './_components/modals/FormModal';

export const ComponentAssetDepreciationType = () => {
  const { t } = useTranslation();
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | string>();
  const [detailId, setDetailId] = useState<number | string>();
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    id: number | string | undefined;
  }>({ isOpen: false, id: undefined });
  const [_page] = useState(1);
  const [_perPage] = useState(10);
  const [_search] = useState('');
  const {
    data: depreciationTypeData,
    isLoading,
    refetch,
  } = useGetAllAssetDepreciationType(_page, _perPage, _search);
  const { mutate: deleteDepreciationType } = useDeleteAssetDepreciationType();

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

  const confirmDelete = useCallback(() => {
    if (!deleteConfirm.id) return;
    deleteDepreciationType(
      typeof deleteConfirm.id === 'string'
        ? parseInt(deleteConfirm.id)
        : deleteConfirm.id,
      {
        onSuccess: () => {
          toast.success(t('success.deleted'));
          refetch();
        },
        onError: () => {
          toast.error(t('error.delete_failed'));
        },
      },
    );
    setDeleteConfirm({ isOpen: false, id: '' });
  }, [deleteConfirm.id, deleteDepreciationType, refetch, t]);

  const handleFormSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <div className='space-y-5'>
      <Button onClick={handleCreate} className='kop-btn kop-btn-primary'>
        <Plus className='mr-2 h-4 w-4' />
        {t('asset_depreciation_type.new_depreciation_type')}
      </Button>

      <FormModal
        isOpen={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        editId={editId as number | string | undefined}
        onSuccess={handleFormSuccess}
      />

      <DetailModal
        isOpen={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId as number | string | undefined}
      />

      <AlertDialog
        open={deleteConfirm.isOpen}
        onOpenChange={open =>
          setDeleteConfirm({ ...deleteConfirm, isOpen: open })
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('common.confirm_delete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('common.this_action_cannot_be_undone')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmDelete}
            className='kop-btn kop-btn-danger'
          >
            {t('common.delete')}
          </AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>

      <div className='space-y-4'>
        <DepreciationTypeTable
          data={depreciationTypeData?.data || []}
          isLoading={isLoading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
};

export default ComponentAssetDepreciationType;
