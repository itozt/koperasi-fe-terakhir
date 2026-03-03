import { ChevronRight } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetFiscalTypeByPkid } from '@/hooks/fixed_asset/fiscal_type/useGetFiscalTypeByPkid';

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
  id?: number | null;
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

    // Refetch data every time modal opens
    const { data: fiscalTypeData, isLoading } = useGetFiscalTypeByPkid(
      id || 0,
      !!id && open,
    );

    const memoizedData = useMemo(
      () => ({
        code: fiscalTypeData?.id?.toString() || '-',
        name: fiscalTypeData?.name || '-',
        description: fiscalTypeData?.description || '-',
        createdAt: fiscalTypeData?.created_date
          ? new Date(fiscalTypeData.created_date).toLocaleDateString('id-ID')
          : '-',
        updatedAt: fiscalTypeData?.updated_date
          ? new Date(fiscalTypeData.updated_date).toLocaleDateString('id-ID')
          : '-',
      }),
      [fiscalTypeData],
    );

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl max-h-[80vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {t('fiscal_type.fiscal_type_details')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {t('view_details')}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            {isLoading ? (
              <div className='space-y-3 p-6'>
                <Skeleton className='h-12 w-full dark:bg-stone-700' />
                <Skeleton className='h-12 w-full dark:bg-stone-700' />
                <Skeleton className='h-12 w-full dark:bg-stone-700' />
              </div>
            ) : (
              <div className='space-y-1 pb-6'>
                {/* Main Information Section */}
                <SectionHeader title={t('basic_information')} />
                <div className='space-y-1 px-2'>
                  <DetailRow
                    label={t('fiscal_type.fiscal_type_code')}
                    value={memoizedData.code}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('fiscal_type.fiscal_type_name')}
                    value={memoizedData.name}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('common.description')}
                    value={memoizedData.description}
                    isLoading={isLoading}
                  />
                </div>

                {/* Metadata Section */}
                <SectionHeader title={t('audit_trail_viewer')} />
                <div className='space-y-1 px-2 pb-4'>
                  <DetailRow
                    label={t('common.created_at')}
                    value={memoizedData.createdAt}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('common.updated_at')}
                    value={memoizedData.updatedAt}
                    isLoading={isLoading}
                  />
                </div>
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  },
);

DetailModal.displayName = 'DetailModal';
