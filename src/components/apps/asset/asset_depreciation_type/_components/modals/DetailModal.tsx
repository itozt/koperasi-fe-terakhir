import React from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAssetDepreciationTypeByPkid } from '@/hooks/fixed_asset/asset_depreciation_type/useGetAssetDepreciationTypeByPkid';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

interface DetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  id?: number | string;
}

const DetailRow = ({
  label,
  value,
  isLoading = false,
}: {
  label: string;
  value?: string | number;
  isLoading?: boolean;
}) => {
  if (isLoading) {
    return (
      <div className='flex justify-between py-2 px-3 hover:bg-stone-50 rounded'>
        <span className='text-sm text-stone-600'>{label}</span>
        <Skeleton className='h-5 w-32' />
      </div>
    );
  }

  return (
    <div className='flex justify-between py-2 px-3 hover:bg-stone-50 rounded'>
      <span className='text-sm text-stone-600'>{label}</span>
      <span className='text-sm font-medium text-stone-900'>{value || '-'}</span>
    </div>
  );
};

const SectionHeader = ({ title }: { title: string }) => (
  <h3 className='text-sm font-semibold text-stone-900 mt-4 mb-2 px-3'>
    {title}
  </h3>
);

export const DetailModal = React.memo(
  ({ isOpen, onOpenChange, id }: DetailModalProps) => {
    const { t } = useTranslation();
    const { data: depreciationTypeData, isLoading } =
      useGetAssetDepreciationTypeByPkid(id || '', isOpen && !!id);

    const formatDate = (dateStr?: string) => {
      if (!dateStr) return '-';
      return new Date(dateStr).toLocaleDateString('id-ID');
    };

    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>{t('asset_depreciation_type.detail')}</DialogTitle>
          </DialogHeader>

          <ScrollArea className='h-[400px] w-full'>
            <div className='space-y-3'>
              <SectionHeader title={t('common.information')} />
              <DetailRow
                label={t('asset_depreciation_type.depreciation_type_code')}
                value={depreciationTypeData?.depreciation_type_code}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('asset_depreciation_type.depreciation_type_name')}
                value={depreciationTypeData?.depreciation_type_name}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('common.description')}
                value={depreciationTypeData?.description}
                isLoading={isLoading}
              />
            </div>
          </ScrollArea>

          {/* Metadata Footer */}
          <div className='flex justify-between text-xs text-stone-500 mt-4 pt-4 border-t border-stone-200'>
            <span>
              {t('common.created')}:{' '}
              {formatDate(depreciationTypeData?.created_date)}
            </span>
            <span>
              {t('common.updated')}:{' '}
              {formatDate(depreciationTypeData?.updated_date)}
            </span>
          </div>
        </DialogContent>
      </Dialog>
    );
  },
);

DetailModal.displayName = 'DetailModal';
