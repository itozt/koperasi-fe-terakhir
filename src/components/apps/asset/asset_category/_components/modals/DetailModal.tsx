import { ChevronRight } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAssetCategoryByPkid } from '@/hooks/fixed_asset/asset_category/useGetAssetCategoryByPkid';

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

interface DetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id?: string | number | null;
}

interface DetailRowProps {
  label: string;
  value?: string | number;
  icon?: React.ReactNode;
  isLoading?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({
  label,
  value,
  icon,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className='flex items-center justify-between py-3 px-4 rounded-lg'>
        <div className='flex items-center gap-3 flex-1'>
          {icon && (
            <div className='text-orange-500 dark:text-orange-400 opacity-60'>
              {icon}
            </div>
          )}
          <Skeleton className='h-4 w-32' />
        </div>
        <Skeleton className='h-4 w-24' />
      </div>
    );
  }

  return (
    <div className='flex items-center justify-between py-3 px-4 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors group'>
      <div className='flex items-center gap-3 flex-1'>
        {icon && (
          <div className='text-orange-500 dark:text-orange-400 opacity-60 group-hover:opacity-100 transition-opacity'>
            {icon}
          </div>
        )}
        <span className='text-sm font-medium text-stone-600 dark:text-stone-400'>
          {label}
        </span>
      </div>
      <div className='flex items-center gap-2'>
        <span className='text-sm font-semibold text-stone-900 dark:text-stone-100 text-right max-w-xs'>
          {value || '-'}
        </span>
        {!isLoading && (
          <ChevronRight className='h-4 w-4 text-stone-300 dark:text-stone-600 opacity-0 group-hover:opacity-100 transition-opacity' />
        )}
      </div>
    </div>
  );
};

const SectionHeader: React.FC<{ title: string }> = ({ title }) => (
  <div className='px-4 pt-4 pb-2'>
    <h3 className='text-sm font-bold text-stone-900 dark:text-orange-400 border-b-2 border-orange-500 pb-2 inline-block'>
      {title}
    </h3>
  </div>
);

export const DetailModal = React.memo(
  ({ open, onOpenChange, id }: DetailModalProps) => {
    const { t } = useTranslation();
    const { data: categoryData, isLoading } = useGetAssetCategoryByPkid(
      id || '',
      open && !!id,
    );

    const memoizedData = useMemo(
      () => ({
        category_code: categoryData?.category_code || '-',
        category_name: categoryData?.category_name || '-',
        description: categoryData?.description || '-',
        createdBy: categoryData?.created_by || '-',
        createdAt: categoryData?.created_date
          ? new Date(categoryData.created_date).toLocaleDateString('id-ID', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : '-',
        updatedBy: categoryData?.updated_by || '-',
        updatedAt: categoryData?.updated_date
          ? new Date(categoryData.updated_date).toLocaleDateString('id-ID', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          : '-',
      }),
      [categoryData],
    );

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {t('asset_category.detail')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {t('view_details')}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            <div className='p-6 space-y-2'>
              <SectionHeader title={t('basic_information')} />
              <DetailRow
                label={t('asset_category.category_code')}
                value={memoizedData.category_code}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('asset_category.category_name')}
                value={memoizedData.category_name}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('description')}
                value={memoizedData.description}
                isLoading={isLoading}
              />

              <SectionHeader title={t('audit_trail_viewer')} />
              <DetailRow
                label={t('created_by')}
                value={memoizedData.createdBy}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('created_at')}
                value={memoizedData.createdAt}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('updated_by')}
                value={memoizedData.updatedBy}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('updated_at')}
                value={memoizedData.updatedAt}
                isLoading={isLoading}
              />
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  },
);

DetailModal.displayName = 'DetailModal';
