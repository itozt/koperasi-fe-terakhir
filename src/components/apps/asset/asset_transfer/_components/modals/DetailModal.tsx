import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAssetTransferByPkid } from '@/hooks/fixed_asset/asset_transfer/useGetAssetTransferByPkid';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface DetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  id?: string;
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
    const { data: transferData, isLoading } = useGetAssetTransferByPkid(
      id || '',
      isOpen && !!id,
    );

    const formatDate = (dateStr?: string) => {
      if (!dateStr) return '-';
      return new Date(dateStr).toLocaleDateString('id-ID');
    };

    const _statusVariant = useMemo(() => {
      const status = transferData?.status || 'pending';
      const variants: Record<string, string> = {
        pending: 'warning',
        approved: 'secondary',
        transferred: 'success',
        cancelled: 'destructive',
      };
      return variants[status] || 'secondary';
    }, [transferData?.status]);

    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader>
            <DialogTitle>{t('asset_transfer.detail')}</DialogTitle>
          </DialogHeader>

          <Tabs defaultValue='overview' className='w-full'>
            <TabsList className='grid w-full grid-cols-2'>
              <TabsTrigger value='overview'>{t('common.overview')}</TabsTrigger>
              <TabsTrigger value='details'>
                {t('asset_transfer.transfer_details')}
              </TabsTrigger>
            </TabsList>

            <ScrollArea className='h-[400px] w-full'>
              <TabsContent value='overview' className='space-y-3'>
                <SectionHeader title={t('common.asset_information')} />
                <DetailRow
                  label={t('asset.asset_code')}
                  value={transferData?.asset_code}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset.asset_name')}
                  value={transferData?.asset_name}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset.asset_type')}
                  value={transferData?.asset_type}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset.book_value')}
                  value={transferData?.book_value}
                  isLoading={isLoading}
                />

                <SectionHeader title={t('common.status')} />
                <DetailRow
                  label=''
                  value={
                    transferData?.status
                      ? t(`status.${transferData.status}`)
                      : '-'
                  }
                  isLoading={isLoading}
                />
              </TabsContent>

              <TabsContent value='details' className='space-y-3'>
                <SectionHeader
                  title={t('asset_transfer.department_information')}
                />
                <DetailRow
                  label={t('asset_transfer.from_department')}
                  value={transferData?.from_department}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset_transfer.to_department')}
                  value={transferData?.to_department}
                  isLoading={isLoading}
                />

                <SectionHeader title={t('asset_transfer.transfer_details')} />
                <DetailRow
                  label={t('asset_transfer.transfer_date')}
                  value={formatDate(transferData?.transfer_date)}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset_transfer.transfer_reason')}
                  value={transferData?.transfer_reason}
                  isLoading={isLoading}
                />

                {transferData?.notes && (
                  <>
                    <SectionHeader title={t('common.notes')} />
                    <DetailRow
                      label=''
                      value={transferData.notes}
                      isLoading={isLoading}
                    />
                  </>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>

          {/* Metadata Footer */}
          <div className='flex justify-between text-xs text-stone-500 mt-4 pt-4 border-t border-stone-200'>
            <span>
              {t('common.created')}: {formatDate(transferData?.created_date)}
            </span>
            <span>
              {t('common.updated')}: {formatDate(transferData?.updated_date)}
            </span>
          </div>
        </DialogContent>
      </Dialog>
    );
  },
);

DetailModal.displayName = 'DetailModal';
