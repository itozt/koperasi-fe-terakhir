import { CircleDollarSign, ClipboardList, Info, Package } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { NumericFormat } from 'react-number-format';

import { useGetAssetRevaluationByPkid } from '@/hooks/fixed_asset/asset_revaluation/useGetAssetRevaluationByPkid';

import { Badge } from '@/components/ui/badge';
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

// ============================================================================
// HELPERS
// ============================================================================

const formatCurrency = (amount: number | undefined) => {
  if (amount === undefined || amount === null) return '-';
  return (
    <NumericFormat
      value={amount}
      displayType='text'
      thousandSeparator='.'
      decimalSeparator=','
      prefix='Rp '
    />
  );
};

const formatDate = (dateString: string | undefined) => {
  if (!dateString) return '-';
  try {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
};

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, isLoading }) => (
  <div className='flex flex-col gap-1'>
    <span className='text-xs font-medium text-stone-500 dark:text-stone-400 uppercase tracking-wide'>
      {label}
    </span>
    {isLoading ? (
      <Skeleton className='h-5 w-3/4' />
    ) : (
      <div className='text-sm font-semibold text-stone-900 dark:text-stone-100 min-h-[20px]'>
        {value}
      </div>
    )}
  </div>
);

const SectionHeader = ({
  title,
  icon,
}: {
  title: string;
  icon?: React.ReactNode;
}) => (
  <div className='flex items-center gap-2 pb-2 border-b border-stone-200 dark:border-stone-800 mb-3'>
    {icon}
    <h3 className='text-sm font-bold text-stone-800 dark:text-stone-200 uppercase tracking-wider'>
      {title}
    </h3>
  </div>
);

// ============================================================================
// COMPONENT
// ============================================================================

interface DetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  id?: number | string;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  isOpen,
  onOpenChange,
  id,
}) => {
  const { t } = useTranslation();

  const { data: revaluationData, isLoading } = useGetAssetRevaluationByPkid(
    id || '',
    !!id && isOpen,
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
        <DialogHeader className='px-4 py-3 border-b border-stroke'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
                {t('asset_revaluation_details')}
              </DialogTitle>
              <Badge
                variant='outline'
                className='bg-panel px-3 text-[10px] uppercase tracking-wider font-bold border-stroke'
              >
                {revaluationData?.pkid ? `#${revaluationData.pkid}` : ''}
              </Badge>
            </div>
          </div>
          <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
            {t('asset_revaluation_detail_description') ||
              'Detailed information about asset revaluation'}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue='general' className='w-full'>
          <div className='px-6 pt-4 bg-stone-50/30 dark:bg-stone-900/30 border-b border-stone-100 dark:border-stone-800'>
            <TabsList className='grid w-full grid-cols-2 mb-4'>
              <TabsTrigger
                value='general'
                className='text-sm font-semibold flex gap-2'
              >
                <ClipboardList className='h-4 w-4' />
                {t('asset_revaluation_tabs_general') || 'General'}
              </TabsTrigger>
              <TabsTrigger
                value='financial'
                className='text-sm font-semibold flex gap-2'
              >
                <CircleDollarSign className='h-4 w-4' />
                {t('asset_revaluation_tabs_financial') || 'Financial'}
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className='h-[400px] w-full'>
            <div className='p-6 space-y-8'>
              {/* General Tab */}
              <TabsContent value='general' className='m-0 space-y-6'>
                <div className='space-y-4'>
                  <SectionHeader
                    title={t('asset_information')}
                    icon={<Package className='h-4 w-4 text-orange-500' />}
                  />
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 bg-stone-50/50 dark:bg-stone-800/30 p-4 rounded-lg border border-stone-100 dark:border-stone-800'>
                    <DetailRow
                      label={t('asset_code')}
                      value={revaluationData?.asset?.code_of_asset || '-'}
                      isLoading={isLoading}
                    />
                    <DetailRow
                      label={t('asset_name')}
                      value={revaluationData?.asset?.name || '-'}
                      isLoading={isLoading}
                    />
                    <DetailRow
                      label={t('asset_type')}
                      value={revaluationData?.asset?.type_of_asset || '-'}
                      isLoading={isLoading}
                    />
                  </div>
                </div>

                <div className='space-y-4'>
                  <SectionHeader
                    title={t('asset_revaluation_title')}
                    icon={<Info className='h-4 w-4 text-orange-500' />}
                  />
                  <div className='p-4 bg-orange-50/30 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/30 rounded-lg'>
                    <p className='text-sm text-stone-600 dark:text-stone-400 leading-relaxed font-bold'>
                      {revaluationData?.title || '-'}
                    </p>
                  </div>
                </div>

                <div className='space-y-4'>
                  <SectionHeader
                    title={t('asset_revaluation_reason')}
                    icon={<Info className='h-4 w-4 text-orange-500' />}
                  />
                  <div className='p-4 bg-orange-50/30 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/30 rounded-lg'>
                    <p className='text-sm text-stone-600 dark:text-stone-400 leading-relaxed font-medium'>
                      {revaluationData?.description || '-'}
                    </p>
                  </div>
                </div>
              </TabsContent>

              {/* Financial Tab */}
              <TabsContent value='financial' className='m-0 space-y-6'>
                <div className='space-y-4'>
                  <SectionHeader
                    title={t('asset_revaluation_value_adjustment')}
                    icon={
                      <CircleDollarSign className='h-4 w-4 text-orange-500' />
                    }
                  />
                  <div className='p-6 rounded-xl bg-stone-50 dark:bg-stone-900/50 border border-stone-100 dark:border-stone-800 space-y-6'>
                    <DetailRow
                      label={t('revaluation_date')}
                      value={
                        <div className='text-lg'>
                          {formatDate(revaluationData?.revaluation_date)}
                        </div>
                      }
                      isLoading={isLoading}
                    />
                    <DetailRow
                      label={t('asset_revaluation_revaluation_year')}
                      value={revaluationData?.revaluation_year || '-'}
                      isLoading={isLoading}
                    />
                    <div className='grid grid-cols-1 gap-8'>
                      <DetailRow
                        label={t('asset_revaluation_new_book_value')}
                        value={
                          <span className='text-3xl font-bold text-orange-600 dark:text-orange-400'>
                            {formatCurrency(
                              revaluationData?.revaluation_amount,
                            )}
                          </span>
                        }
                        isLoading={isLoading}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
            </div>
          </ScrollArea>
        </Tabs>

        <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            className='h-10 px-8 border-stroke bg-panel text-font-teks-standar hover:bg-black/[0.03] dark:hover:bg-white/[0.06]'
          >
            {t('close') || 'Close'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
