'use client';

import { Plus } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteAssetMaintenanceType } from '@/hooks/fixed_asset/asset_maintenance_type/useDeleteAssetMaintenanceType';
import { useGetAllAssetMaintenanceType } from '@/hooks/fixed_asset/asset_maintenance_type/useGetAllAssetMaintenanceType';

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

import MaintenanceTypeTable from './_components/maintenance-type-table';
import { DetailModal } from './_components/modals/DetailModal';
import { FormModal } from './_components/modals/FormModal';

export const ComponentAssetMaintenanceType = () => {
  const { t } = useTranslation();
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editId, setEditId] = useState<number | string | undefined>(undefined);
  const [detailId, setDetailId] = useState<number | string | undefined>(
    undefined,
  );
  const [deleteConfirm, setDeleteConfirm] = useState<{
    isOpen: boolean;
    id: number | string | null;
  }>({
    isOpen: false,
    id: null,
  });
  const [page, _setPage] = useState(1);
  const [perPage, _setPerPage] = useState(10);
  const [_search, _setSearch] = useState('');
  const {
    data: maintenanceTypeData,
    isLoading,
    refetch,
  } = useGetAllAssetMaintenanceType(page, perPage, _search);
  const { mutate: deleteMaintenanceType } = useDeleteAssetMaintenanceType();

  const handleCreate = useCallback(() => {
    setEditId(undefined);
    setIsFormModalOpen(true);
  }, []);

  const handleEdit = useCallback((id: number | string) => {
    setEditId(id);
    setIsFormModalOpen(true);
  }, []);

  const handleView = useCallback((id: number | string) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  }, []);

  const handleDelete = useCallback((id: number | string) => {
    setDeleteConfirm({ isOpen: true, id: Number(id) });
  }, []);

  const confirmDelete = useCallback(() => {
    if (!deleteConfirm.id) return;
    deleteMaintenanceType(deleteConfirm.id, {
      onSuccess: () => {
        toast.success(t('success.deleted'));
        refetch();
      },
      onError: () => {
        toast.error(t('error.delete_failed'));
      },
    });
    setDeleteConfirm({ isOpen: false, id: null });
  }, [deleteConfirm.id, deleteMaintenanceType, refetch, t]);

  const handleFormSuccess = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <div className='space-y-5'>
      <Button onClick={handleCreate} className='kop-btn kop-btn-primary'>
        <Plus className='mr-2 h-4 w-4' />
        {t('asset_maintenance_type.new_maintenance_type')}
      </Button>

      <FormModal
        isOpen={isFormModalOpen}
        onOpenChange={setIsFormModalOpen}
        editId={editId}
        onSuccess={handleFormSuccess}
      />

      <DetailModal
        isOpen={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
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

      <MaintenanceTypeTable
        data={maintenanceTypeData?.data || []}
        isLoading={isLoading}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
};

export default ComponentAssetMaintenanceType;
