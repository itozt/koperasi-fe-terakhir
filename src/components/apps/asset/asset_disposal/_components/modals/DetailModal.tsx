import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAssetDisposalByPkid } from '@/hooks/fixed_asset/asset_disposal/useGetAssetDisposalByPkid';

import { Badge } from '@/components/ui/badge';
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

interface DetailRowProps {
  label: string;
  value: string | number | React.ReactNode;
  isLoading?: boolean;
}

const DetailRow = ({ label, value, isLoading }: DetailRowProps) => (
  <div className='flex justify-between py-2 border-b border-stone-200 dark:border-stone-700'>
    <span className='text-stone-600 dark:text-stone-400 text-sm'>{label}</span>
    {isLoading ? (
      <Skeleton className='h-4 w-32' />
    ) : (
      <span className='text-stone-900 dark:text-stone-50 font-medium text-sm'>
        {value}
      </span>
    )}
  </div>
);

interface SectionHeaderProps {
  title: string;
  icon?: React.ReactNode;
}

const SectionHeader = ({ title, icon }: SectionHeaderProps) => (
  <div className='flex items-center gap-2 mt-4 mb-3 pt-3'>
    {icon}
    <h3 className='text-stone-900 dark:text-orange-400 font-semibold text-sm'>
      {title}
    </h3>
  </div>
);

const getStatusConfig = (
  status: string,
): {
  color: 'success' | 'warning' | 'destructive' | 'secondary' | 'outline';
  label: string;
} => {
  switch (status) {
    case 'pending':
      return { color: 'warning', label: 'Pending' };
    case 'approved':
      return { color: 'secondary', label: 'Approved' };
    case 'disposed':
      return { color: 'success', label: 'Disposed' };
    case 'cancelled':
      return { color: 'destructive', label: 'Cancelled' };
    default:
      return { color: 'outline', label: status };
  }
};

const formatCurrency = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
  }).format(num);
};

const formatDate = (date: string | null | undefined): string => {
  if (!date) return '-';
  try {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return date;
  }
};

export const DetailModal = React.memo(
  ({ isOpen, onOpenChange, id }: DetailModalProps) => {
    const { t } = useTranslation();

    const { data: disposalData, isLoading } = useGetAssetDisposalByPkid(
      id || '',
      isOpen && !!id,
    );

    const statusConfig = useMemo(() => {
      if (!disposalData) return { color: 'outline' as const, label: '-' };
      return getStatusConfig(disposalData.status);
    }, [disposalData]);

    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader>
            <div className='flex items-center justify-between'>
              <DialogTitle>{t('asset_disposal.disposal_details')}</DialogTitle>
              {disposalData && (
                <Badge variant={statusConfig.color}>
                  {t(`status.${statusConfig.label.toLowerCase()}`)}
                </Badge>
              )}
            </div>
          </DialogHeader>

          <ScrollArea className='h-[500px] w-full pr-4'>
            <Tabs defaultValue='overview' className='w-full'>
              <TabsList className='grid w-full grid-cols-3'>
                <TabsTrigger value='overview'>
                  {t('common.overview')}
                </TabsTrigger>
                <TabsTrigger value='amounts'>
                  {t('asset_disposal.amounts')}
                </TabsTrigger>
                <TabsTrigger value='gl_posting'>
                  {t('asset_disposal.gl_posting')}
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value='overview' className='space-y-2 mt-4'>
                <SectionHeader title={t('asset.asset_information')} />
                <DetailRow
                  label={t('asset.asset_code')}
                  value={disposalData?.asset?.code_of_asset || '-'}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset.asset_name')}
                  value={disposalData?.asset?.name || '-'}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset.asset_type')}
                  value={disposalData?.asset?.type_of_asset || '-'}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset.book_value')}
                  value={formatCurrency(disposalData?.asset?.book_value)}
                  isLoading={isLoading}
                />

                <SectionHeader
                  title={t('asset_disposal.disposal_information')}
                />
                <DetailRow
                  label={t('asset_disposal.disposal_date')}
                  value={formatDate(disposalData?.disposal_date)}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset_disposal.disposal_reason')}
                  value={disposalData?.disposal_reason || '-'}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('common.notes')}
                  value={disposalData?.notes || '-'}
                  isLoading={isLoading}
                />
              </TabsContent>

              {/* Amounts Tab */}
              <TabsContent value='amounts' className='space-y-2 mt-4'>
                <SectionHeader title={t('asset_disposal.disposal_amounts')} />
                <DetailRow
                  label={t('asset_disposal.estimated_disposal_amount')}
                  value={formatCurrency(
                    disposalData?.estimated_disposal_amount,
                  )}
                  isLoading={isLoading}
                />
                <DetailRow
                  label={t('asset_disposal.actual_disposal_amount')}
                  value={
                    disposalData?.actual_disposal_amount
                      ? formatCurrency(disposalData.actual_disposal_amount)
                      : '-'
                  }
                  isLoading={isLoading}
                />
                {disposalData?.estimated_disposal_amount &&
                  disposalData?.actual_disposal_amount && (
                    <>
                      <DetailRow
                        label={t('asset_disposal.difference')}
                        value={formatCurrency(
                          Number(disposalData.actual_disposal_amount) -
                            Number(disposalData.estimated_disposal_amount),
                        )}
                        isLoading={isLoading}
                      />
                    </>
                  )}
              </TabsContent>

              {/* GL Posting Tab */}
              <TabsContent value='gl_posting' className='space-y-2 mt-4'>
                <SectionHeader
                  title={t('asset_disposal.gl_posting_information')}
                />
                <DetailRow
                  label={t('asset_disposal.post_gl_journal')}
                  value={
                    disposalData?.posting_gl_journal ? (
                      <Badge variant='success'>{t('common.yes')}</Badge>
                    ) : (
                      <Badge variant='outline'>{t('common.no')}</Badge>
                    )
                  }
                  isLoading={isLoading}
                />
                {disposalData?.posting_gl_journal && (
                  <>
                    <DetailRow
                      label={t('asset.gl_account')}
                      value={disposalData?.posting_coa?.code_of_account || '-'}
                      isLoading={isLoading}
                    />
                    <DetailRow
                      label={t('asset.account_name')}
                      value={disposalData?.posting_coa?.name_of_account || '-'}
                      isLoading={isLoading}
                    />
                  </>
                )}
              </TabsContent>
            </Tabs>

            {/* Metadata Footer */}
            {disposalData && (
              <div className='mt-6 pt-4 border-t border-stone-200 dark:border-stone-700'>
                <p className='text-xs text-stone-500 dark:text-stone-400'>
                  {t('common.created')}: {formatDate(disposalData.created_date)}
                </p>
                {disposalData.updated_date && (
                  <p className='text-xs text-stone-500 dark:text-stone-400'>
                    {t('common.updated')}:{' '}
                    {formatDate(disposalData.updated_date)}
                  </p>
                )}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    );
  },
);

DetailModal.displayName = 'DetailModal';
