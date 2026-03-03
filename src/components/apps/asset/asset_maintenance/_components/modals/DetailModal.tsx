import { useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  CheckCircle,
  CircleDollarSign,
  ClipboardList,
  Info,
  Package,
  Zap,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCompleteAssetMaintenance } from '@/hooks/fixed_asset/asset_maintenance/useCompleteAssetMaintenance';
import { useForceUnmaintenance } from '@/hooks/fixed_asset/asset_maintenance/useForceUnmaintenance';
import { useGetAssetMaintenanceByPkid } from '@/hooks/fixed_asset/asset_maintenance/useGetAssetMaintenanceByPkid';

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

const formatCurrency = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

interface DetailModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  id?: number | string;
}

interface DetailRowProps {
  label: string;
  value: string | number | React.ReactNode;
  isLoading?: boolean;
}

const DetailRow = ({ label, value, isLoading }: DetailRowProps) => (
  <div className='flex justify-between py-2.5 border-b border-stone-100 dark:border-stone-800 last:border-none'>
    <span className='text-stone-500 dark:text-stone-400 text-sm'>{label}</span>
    {isLoading ? (
      <Skeleton className='h-4 w-32' />
    ) : (
      <span className='text-stone-900 dark:text-stone-50 font-semibold text-sm text-right'>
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
  <div className='flex items-center gap-2 mt-6 mb-3 pt-3 first:mt-2'>
    {icon}
    <h3 className='text-stone-900 dark:text-orange-400 font-bold text-xs uppercase tracking-wider'>
      {title}
    </h3>
  </div>
);

const getStatusConfig = (status: string) => {
  const s = status?.toLowerCase();
  switch (s) {
    case 'pending':
      return { variant: 'warning' as const, label: 'Pending' };
    case 'approved':
      return { variant: 'secondary' as const, label: 'Approved' };
    case 'completed':
      return { variant: 'success' as const, label: 'Completed' };
    case 'cancelled':
      return { variant: 'destructive' as const, label: 'Cancelled' };
    default:
      return { variant: 'outline' as const, label: status || 'Unknown' };
  }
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
    const queryClient = useQueryClient();

    const { data: maintenanceData, isLoading } = useGetAssetMaintenanceByPkid(
      id ? String(id) : '',
      isOpen && !!id,
    );

    const completeMaintenanceMutation = useCompleteAssetMaintenance();

    const handleComplete = async () => {
      if (!id) return;

      try {
        await completeMaintenanceMutation.mutateAsync(Number(id));
        toast.success(
          t('maintenance_completed_successfully') ||
            'Maintenance completed successfully',
        );
        queryClient.invalidateQueries({ queryKey: ['assetMaintenanceByPkid'] });
        queryClient.invalidateQueries({ queryKey: ['allAssetMaintenance'] });
        onOpenChange(false);
        // eslint-disable-next-line unused-imports/no-unused-vars
      } catch (error) {
        toast.error(
          t('failed_to_complete_maintenance') ||
            'Failed to complete maintenance',
        );
      }
    };

    const forceUnmaintenanceMutation = useForceUnmaintenance();

    const handleForceUnmaintenance = async () => {
      if (!id) return;

      try {
        await forceUnmaintenanceMutation.mutateAsync(Number(id));
        toast.success(
          t('asset_unmaintenance_forced') ||
            'Asset unmaintenance forced successfully',
        );
        queryClient.invalidateQueries({ queryKey: ['assetMaintenanceByPkid'] });
        queryClient.invalidateQueries({ queryKey: ['allAssetMaintenance'] });
        onOpenChange(false);
        // eslint-disable-next-line unused-imports/no-unused-vars
      } catch (error) {
        toast.error(
          t('failed_to_force_unmaintenance') || 'Failed to force unmaintenance',
        );
      }
    };

    const statusConfig = useMemo(() => {
      return getStatusConfig(maintenanceData?.status || 'pending');
    }, [maintenanceData]);

    return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
                  {t('asset_maintenance_maintenance_details')}
                </DialogTitle>
                <Badge
                  variant={statusConfig.variant}
                  className='rounded-full px-3 text-[10px] uppercase tracking-wider font-bold'
                >
                  {t(`status_${statusConfig.label.toLowerCase()}`) ||
                    statusConfig.label}
                </Badge>
              </div>
            </div>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {maintenanceData?.title || t('asset_maintenance_description')}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue='overview' className='w-full'>
            <div className='px-6 pt-4 bg-stone-50/30 dark:bg-stone-900/30 border-b border-stone-100 dark:border-stone-800'>
              <TabsList className='grid w-full grid-cols-2 mb-4'>
                <TabsTrigger
                  value='overview'
                  className='text-sm font-semibold flex gap-2'
                >
                  <ClipboardList className='h-4 w-4' />
                  {t('overview') || 'Overview'}
                </TabsTrigger>
                <TabsTrigger
                  value='costs'
                  className='text-sm font-semibold flex gap-2'
                >
                  <CircleDollarSign className='h-4 w-4' />
                  {t('asset_maintenance_costs') || 'Cost Analysis'}
                </TabsTrigger>
              </TabsList>
            </div>

            <ScrollArea className='h-[450px] w-full'>
              <div className='p-6 space-y-8'>
                {/* Overview Tab */}
                <TabsContent value='overview' className='m-0 space-y-6'>
                  <div className='space-y-4'>
                    <SectionHeader
                      title={t('asset_information')}
                      icon={<Package className='h-4 w-4 text-orange-500' />}
                    />
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 bg-stone-50/50 dark:bg-stone-800/30 p-4 rounded-lg border border-stone-100 dark:border-stone-800'>
                      <DetailRow
                        label={t('asset_code')}
                        value={maintenanceData?.asset?.code_of_asset || '-'}
                        isLoading={isLoading}
                      />
                      <DetailRow
                        label={t('asset_name')}
                        value={maintenanceData?.asset?.name || '-'}
                        isLoading={isLoading}
                      />
                    </div>
                  </div>

                  <div className='space-y-4'>
                    <SectionHeader
                      title={t('asset_maintenance_information')}
                      icon={<Calendar className='h-4 w-4 text-orange-500' />}
                    />
                    <div className='grid grid-cols-1 gap-2 bg-stone-50/50 dark:bg-stone-800/30 p-4 rounded-lg border border-stone-100 dark:border-stone-800'>
                      <DetailRow
                        label={t('asset_maintenance_maintenance_type')}
                        value={
                          <Badge
                            variant='outline'
                            className='bg-panel font-semibold border-stroke'
                          >
                            {maintenanceData?.maintenance_type || '-'}
                          </Badge>
                        }
                        isLoading={isLoading}
                      />
                      <div className='grid grid-cols-2 gap-4'>
                        <DetailRow
                          label={t('asset_maintenance_start_date')}
                          value={formatDate(maintenanceData?.start_date)}
                          isLoading={isLoading}
                        />
                        <DetailRow
                          label={t('asset_maintenance_finish_date')}
                          value={formatDate(maintenanceData?.finish_date)}
                          isLoading={isLoading}
                        />
                      </div>
                    </div>
                  </div>

                  {maintenanceData?.description && (
                    <div className='space-y-3'>
                      <SectionHeader
                        title={t('description')}
                        icon={<Info className='h-4 w-4 text-orange-500' />}
                      />
                      <div className='p-4 bg-orange-50/30 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/30 rounded-lg'>
                        <p className='text-sm text-stone-600 dark:text-stone-400 leading-relaxed'>
                          {maintenanceData.description}
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Costs Tab */}
                <TabsContent value='costs' className='m-0 space-y-6'>
                  <div className='space-y-4'>
                    <SectionHeader
                      title={t('asset_maintenance_maintenance_costs')}
                      icon={
                        <CircleDollarSign className='h-4 w-4 text-orange-500' />
                      }
                    />
                    <div className='p-6 rounded-xl bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 space-y-4'>
                      <DetailRow
                        label={t('asset_maintenance_maintenance_cost')}
                        value={
                          <span className='text-lg font-bold text-orange-600 dark:text-orange-400'>
                            {formatCurrency(maintenanceData?.maintenance_cost)}
                          </span>
                        }
                        isLoading={isLoading}
                      />

                      {maintenanceData?.cash_bank_coa && (
                        <div className='pt-4 border-t border-orange-200 dark:border-orange-900/50 space-y-2'>
                          <p className='text-[10px] font-bold uppercase tracking-wider text-orange-800 dark:text-orange-400'>
                            {t('asset_maintenance_cash_bank_account') ||
                              'Linked Account'}
                          </p>
                          <div className='flex flex-col'>
                            <span className='font-mono text-xs text-stone-500 dark:text-stone-400'>
                              {maintenanceData.cash_bank_coa.code_of_account}
                            </span>
                            <span className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                              {maintenanceData.cash_bank_coa.name_of_account}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {maintenanceData?.notes && (
                    <div className='space-y-3'>
                      <SectionHeader title={t('notes')} />
                      <div className='p-4 bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-800 rounded-lg'>
                        <p className='text-sm text-stone-600 dark:text-stone-400 italic'>
                          {maintenanceData.notes}
                        </p>
                      </div>
                    </div>
                  )}
                </TabsContent>
              </div>
            </ScrollArea>
          </Tabs>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            {maintenanceData?.status?.toLowerCase() === 'approved' && (
              <>
                <Button
                  onClick={handleForceUnmaintenance}
                  disabled={forceUnmaintenanceMutation.isPending}
                  className='h-10 px-8 kop-btn kop-btn-danger'
                >
                  <Zap className='w-4 h-4 mr-2' />
                  {forceUnmaintenanceMutation.isPending
                    ? t('forcing') || 'Forcing...'
                    : t('force_unmaintenance') || 'Force Unmaintenance'}
                </Button>
                <Button
                  onClick={handleComplete}
                  disabled={completeMaintenanceMutation.isPending}
                  className='h-10 px-8 bg-[var(--true-bool)] hover:brightness-110 text-white'
                >
                  <CheckCircle className='w-4 h-4 mr-2' />
                  {completeMaintenanceMutation.isPending
                    ? t('completing') || 'Completing...'
                    : t('complete_maintenance') || 'Complete Maintenance'}
                </Button>
              </>
            )}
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
  },
);

DetailModal.displayName = 'DetailModal';
