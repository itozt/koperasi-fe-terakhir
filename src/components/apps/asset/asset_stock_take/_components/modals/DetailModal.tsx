import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAssetStockTakeByPkid } from '@/hooks/fixed_asset/asset_stock_take/useGetAssetStockTakeByPkid';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
      <div className='flex justify-between py-2 px-3 hover:bg-stone-50 dark:hover:bg-stone-800 rounded'>
        <span className='text-sm text-stone-500 dark:text-stone-400'>
          {label}
        </span>
        <Skeleton className='h-5 w-32' />
      </div>
    );
  }

  return (
    <div className='flex justify-between py-2 px-3 hover:bg-stone-50 dark:hover:bg-stone-800 rounded transition-colors'>
      <span className='text-sm text-stone-500 dark:text-stone-400 font-medium'>
        {label}
      </span>
      <span className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
        {value || '-'}
      </span>
    </div>
  );
};

const SectionHeader = ({ title }: { title: string }) => (
  <h3 className='text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mt-6 mb-3 px-3'>
    {title}
  </h3>
);

export const DetailModal = React.memo(
  ({ isOpen, onOpenChange, id }: DetailModalProps) => {
    const { t } = useTranslation();
    const { data: stockTakeData, isLoading } = useGetAssetStockTakeByPkid(
      id || '',
      isOpen && !!id,
    );

    const formatDate = (dateStr?: string) => {
      if (!dateStr) return '-';
      return new Date(dateStr).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    };

    const formatNumber = (num?: number | string) => {
      if (num === null || num === undefined) return '-';
      return Number(num).toLocaleString('id-ID');
    };

    const varianceDisplay = useMemo(() => {
      if (!stockTakeData?.variance && stockTakeData?.variance !== 0) {
        return {
          value: '-',
          color: 'text-stone-900 dark:text-stone-100',
        };
      }

      const variance = Number(stockTakeData.variance);
      const isPositive = variance > 0;
      const isNegative = variance < 0;

      return {
        value: formatNumber(variance),
        color: isPositive
          ? 'text-green-600 dark:text-green-500'
          : isNegative
            ? 'text-red-600 dark:text-red-500'
            : 'text-stone-900 dark:text-stone-100',
      };
    }, [stockTakeData?.variance]);

    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {t('asset_stock_take.detail')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {stockTakeData?.stock_take_number || 'Loading...'}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full bg-panel'>
            <div className='p-6 min-h-[400px]'>
              <Tabs defaultValue='overview' className='w-full'>
                <TabsList className='grid w-full grid-cols-2 mb-6'>
                  <TabsTrigger value='overview' className='font-semibold'>
                    {t('common.overview')}
                  </TabsTrigger>
                  <TabsTrigger value='variance' className='font-semibold'>
                    {t('asset_stock_take.variance_details')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value='overview'
                  className='space-y-1 focus:outline-none'
                >
                  <SectionHeader title={t('common.asset_information')} />
                  <DetailRow
                    label={t('asset.asset_code')}
                    value={stockTakeData?.asset_code}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('asset.asset_name')}
                    value={stockTakeData?.asset_name}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('asset.asset_type')}
                    value={stockTakeData?.asset_type}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('asset.quantity')}
                    value={formatNumber(stockTakeData?.quantity)}
                    isLoading={isLoading}
                  />

                  <SectionHeader
                    title={t('asset_stock_take.stock_take_information')}
                  />
                  <DetailRow
                    label={t('asset_stock_take.stock_take_date')}
                    value={formatDate(stockTakeData?.stock_take_date)}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('asset_stock_take.expected_quantity')}
                    value={formatNumber(stockTakeData?.expected_quantity)}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('asset_stock_take.actual_quantity')}
                    value={formatNumber(stockTakeData?.actual_quantity)}
                    isLoading={isLoading}
                  />
                  <DetailRow
                    label={t('common.status')}
                    value={
                      stockTakeData?.status
                        ? t(`status.${stockTakeData.status}`)
                        : '-'
                    }
                    isLoading={isLoading}
                  />

                  {stockTakeData?.notes && (
                    <>
                      <SectionHeader title={t('common.notes')} />
                      <div className='p-3 bg-stone-50 dark:bg-stone-800/50 rounded-lg border border-stone-100 dark:border-stone-800 text-sm text-stone-600 dark:text-stone-400'>
                        {stockTakeData.notes}
                      </div>
                    </>
                  )}
                </TabsContent>

                <TabsContent
                  value='variance'
                  className='space-y-6 focus:outline-none'
                >
                  <SectionHeader
                    title={t('asset_stock_take.variance_analysis')}
                  />
                  <div className='bg-stone-50 dark:bg-stone-800/30 rounded-lg border border-stone-100 dark:border-stone-800 p-6'>
                    <div className='grid grid-cols-2 gap-8'>
                      <div>
                        <p className='text-xs font-medium text-stone-500 dark:text-stone-400 mb-1.5 uppercase tracking-wide'>
                          {t('asset_stock_take.expected_quantity')}
                        </p>
                        <p className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
                          {formatNumber(stockTakeData?.expected_quantity)}
                        </p>
                      </div>
                      <div>
                        <p className='text-xs font-medium text-stone-500 dark:text-stone-400 mb-1.5 uppercase tracking-wide'>
                          {t('asset_stock_take.actual_quantity')}
                        </p>
                        <p className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
                          {formatNumber(stockTakeData?.actual_quantity)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className='bg-orange-50 dark:bg-orange-950/20 rounded-lg border border-orange-100 dark:border-orange-900/30 p-6 flex flex-col items-center justify-center text-center'>
                    <p className='text-sm font-semibold text-orange-800 dark:text-orange-300 mb-2'>
                      {t('asset_stock_take.variance')}
                    </p>
                    <p
                      className={`text-4xl font-black ${varianceDisplay.color}`}
                    >
                      {varianceDisplay.value}
                    </p>
                    <div className='mt-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-panel text-stone-800 dark:text-stone-200 shadow-sm'>
                      {Number(stockTakeData?.variance || 0) > 0
                        ? t('asset_stock_take.variance_surplus')
                        : Number(stockTakeData?.variance || 0) < 0
                          ? t('asset_stock_take.variance_shortage')
                          : t('asset_stock_take.variance_match')}
                    </div>
                  </div>

                  {stockTakeData?.description && (
                    <div className='space-y-2'>
                      <SectionHeader
                        title={t('asset_stock_take.variance_description')}
                      />
                      <div className='bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-100 dark:border-blue-900/30 p-4'>
                        <p className='text-sm text-blue-900 dark:text-blue-100 leading-relaxed font-medium'>
                          {stockTakeData.description}
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            <div className='flex-1 flex justify-between items-center text-xs text-stone-400 dark:text-stone-500'>
              <span>
                {t('common.created')}: {formatDate(stockTakeData?.created_date)}
              </span>
            </div>
            <Button
              variant='outline'
              onClick={() => onOpenChange(false)}
              className='bg-panel'
            >
              {t('close')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

DetailModal.displayName = 'DetailModal';
