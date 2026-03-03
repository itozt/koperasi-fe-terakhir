'use client';

import {
  Activity,
  BarChart,
  Building2,
  Calendar,
  Copy,
  DollarSign,
  FileText,
  Hash,
  Info,
  Layers,
  MapPin,
  User,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useGetAssetByPkid } from '@/hooks/fixed_asset/asset_registration/useGetAssetByPkid';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import { AssetDetail } from '@/helpers/utils/fixed_asset/asset_registration';

// ============================================================================
// TYPES
// ============================================================================

interface DetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: number | null;
}

// ============================================================================
// UTILITY COMPONENTS
// ============================================================================

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
  icon?: React.ReactNode;
}

function DetailRow({ label, value, isLoading, icon }: DetailRowProps) {
  return (
    <div className='flex justify-between items-start py-3 border-b border-stone-100 dark:border-stone-800 last:border-0 hover:bg-stone-50/80 dark:hover:bg-stone-900/50 rounded-md px-2 transition-all'>
      <div className='flex items-center gap-2.5 pt-0.5'>
        {icon && <span className='text-stone-400'>{icon}</span>}
        <span className='text-sm text-stone-500 dark:text-stone-400 font-medium'>
          {label}
        </span>
      </div>
      {isLoading ? (
        <Skeleton className='h-4 w-32' />
      ) : (
        <span className='text-sm font-semibold text-stone-900 dark:text-stone-100 text-right max-w-[60%] break-words leading-tight'>
          {value || '-'}
        </span>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const DetailModal: React.FC<DetailModalProps> = ({
  open,
  onOpenChange,
  id,
}) => {
  const { t } = useTranslation();

  const { data: asset, isLoading } = useGetAssetByPkid(
    id || 0,
    !!id && open,
  ) as { data: AssetDetail | undefined; isLoading: boolean };

  const formatCurrency = (value: number | undefined) => {
    if (value === undefined || value === null) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (date: string | undefined) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string | undefined) => {
    const statusMap: Record<
      string,
      'success' | 'warning' | 'destructive' | 'secondary'
    > = {
      ACTIVE: 'success',
      DRAFT: 'warning',
      DELETED: 'destructive',
      PENDING: 'secondary',
    };
    return statusMap[status?.toUpperCase() || 'DRAFT'] || 'secondary';
  };

  const handleCopyCode = () => {
    if (asset?.code_of_asset) {
      navigator.clipboard.writeText(asset.code_of_asset);
      toast.success(t('copied_to_clipboard', { defaultValue: 'Copied!' }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-4xl h-[90vh] flex flex-col p-0 gap-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
        {/* Custom Close Button */}
        <DialogClose className='absolute right-4 top-4 rounded-full p-2 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors z-50 focus:outline-none focus:ring-2 focus:ring-stone-400'>
          <X className='h-5 w-5 text-stone-500' />
        </DialogClose>

        <DialogHeader className='px-4 py-3 bg-panel border-b border-stroke z-10 shrink-0'>
          <div className='flex items-start justify-between pr-8'>
            <div>
              <DialogTitle className='text-lg font-semibold flex items-center gap-3 text-font-teks-tebal'>
                <span className='flex items-center justify-center w-10 h-10 rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-500'>
                  <Building2 className='w-6 h-6' />
                </span>
                <span className='truncate max-w-[500px]' title={asset?.name}>
                  {asset?.name || t('loading')}
                </span>

                {!isLoading && asset && (
                  <Badge
                    variant={getStatusBadge(asset.status)}
                    className='ml-2 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider rounded-md'
                  >
                    {asset.status}
                  </Badge>
                )}
              </DialogTitle>
              <DialogDescription className='mt-2 text-font-teks-tipis font-medium ml-[52px]'>
                {t('asset_detail_view')}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className='flex-1 bg-stone-50/50 dark:bg-stone-950/50'>
          <div className='p-6 max-w-5xl mx-auto'>
            {/* Key Metrics Banner */}
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4 mb-8'>
              <Card className='bg-panel border-none shadow-sm ring-1 ring-stone-200/50 dark:ring-stone-800 relative overflow-hidden group'>
                <div className='absolute top-0 left-0 w-1 h-full bg-blue-500 rounded-l-md'></div>
                <CardContent className='p-5 flex flex-col relative z-10'>
                  <span className='text-xs text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2'>
                    <Hash className='w-3.5 h-3.5' /> {t('code')}
                  </span>
                  <div className='flex items-center justify-between'>
                    <span className='text-lg font-bold text-stone-900 dark:text-stone-100 font-mono tracking-tight'>
                      {asset?.code_of_asset || '-'}
                    </span>
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant='ghost'
                            size='icon'
                            className='h-7 w-7 text-stone-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20'
                            onClick={handleCopyCode}
                          >
                            <Copy className='w-3.5 h-3.5' />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Copy Code</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>
                </CardContent>
              </Card>

              <Card className='bg-panel border-none shadow-sm ring-1 ring-stone-200/50 dark:ring-stone-800 relative overflow-hidden group'>
                <div className='absolute top-0 left-0 w-1 h-full bg-emerald-500 rounded-l-md'></div>
                <CardContent className='p-5 flex flex-col relative z-10'>
                  <span className='text-xs text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2'>
                    <DollarSign className='w-3.5 h-3.5' /> {t('book_value')}
                  </span>
                  <span className='text-xl font-bold text-emerald-600 dark:text-emerald-400 tracking-tight'>
                    {formatCurrency(asset?.book_value)}
                  </span>
                </CardContent>
              </Card>

              <Card className='bg-panel border-none shadow-sm ring-1 ring-stone-200/50 dark:ring-stone-800 relative overflow-hidden group'>
                <div className='absolute top-0 left-0 w-1 h-full bg-purple-500 rounded-l-md'></div>
                <CardContent className='p-5 flex flex-col relative z-10'>
                  <span className='text-xs text-stone-500 dark:text-stone-400 font-bold uppercase tracking-wider mb-2 flex items-center gap-2'>
                    <Calendar className='w-3.5 h-3.5' /> {t('purchase_date')}
                  </span>
                  <span className='text-lg font-bold text-stone-900 dark:text-stone-100 tracking-tight'>
                    {formatDate(asset?.purchase_date)}
                  </span>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue='overview' className='w-full space-y-8'>
              <div className='flex justify-center'>
                <TabsList className='inline-flex h-11 items-center justify-center rounded-full bg-stone-200/50 dark:bg-stone-800/50 p-1 text-stone-500 dark:text-stone-400'>
                  <TabsTrigger
                    value='overview'
                    className='rounded-full px-6 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-stone-950 data-[state=active]:shadow-sm dark:data-[state=active]:bg-stone-950 dark:data-[state=active]:text-stone-50'
                  >
                    {t('overview')}
                  </TabsTrigger>
                  <TabsTrigger
                    value='location'
                    className='rounded-full px-6 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-stone-950 data-[state=active]:shadow-sm dark:data-[state=active]:bg-stone-950 dark:data-[state=active]:text-stone-50'
                  >
                    {t('location')}
                  </TabsTrigger>
                  <TabsTrigger
                    value='accounts'
                    className='rounded-full px-6 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-stone-950 data-[state=active]:shadow-sm dark:data-[state=active]:bg-stone-950 dark:data-[state=active]:text-stone-50'
                  >
                    {t('gl_accounts')}
                  </TabsTrigger>
                  <TabsTrigger
                    value='depreciation'
                    className='rounded-full px-6 py-2 text-sm font-medium transition-all data-[state=active]:bg-white data-[state=active]:text-stone-950 data-[state=active]:shadow-sm dark:data-[state=active]:bg-stone-950 dark:data-[state=active]:text-stone-50'
                  >
                    {t('depreciation')}
                  </TabsTrigger>
                </TabsList>
              </div>

              {/* Overview Tab */}
              <TabsContent
                value='overview'
                className='space-y-6 focus-visible:outline-none animate-in slide-in-from-bottom-2 duration-500'
              >
                <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                  {/* Left Column */}
                  <div className='space-y-8'>
                    <div className='space-y-3'>
                      <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                        <Info className='w-4 h-4 text-blue-500' />{' '}
                        {t('basic_information')}
                      </h3>
                      <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                        <CardContent className='p-1'>
                          <DetailRow
                            label={t('name')}
                            value={asset?.name}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('type')}
                            value={asset?.type_of_asset}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('category')}
                            value={asset?.category?.name}
                            icon={<Layers className='w-3.5 h-3.5 mt-0.5' />}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('fiscal_type')}
                            value={asset?.fiscal_type?.name}
                            icon={<Activity className='w-3.5 h-3.5 mt-0.5' />}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('group')}
                            value={asset?.group?.name}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('created_date')}
                            value={formatDate(asset?.created_date)}
                            isLoading={isLoading}
                            icon={<Calendar className='w-3.5 h-3.5 mt-0.5' />}
                          />
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className='space-y-8'>
                    <div className='space-y-3'>
                      <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                        <DollarSign className='w-4 h-4 text-emerald-500' />{' '}
                        {t('pricing_information')}
                      </h3>
                      <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                        <CardContent className='p-1'>
                          <DetailRow
                            label={t('unit_price')}
                            value={formatCurrency(asset?.price)}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('quantity')}
                            value={asset?.quantity}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('total_price')}
                            value={
                              <span className='text-emerald-600 dark:text-emerald-400 font-bold'>
                                {formatCurrency(asset?.total_price)}
                              </span>
                            }
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('residual_value')}
                            value={formatCurrency(asset?.residual_value)}
                            isLoading={isLoading}
                          />
                        </CardContent>
                      </Card>
                    </div>

                    <div className='space-y-3'>
                      <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                        <User className='w-4 h-4 text-purple-500' />{' '}
                        {t('supplier_information')}
                      </h3>
                      <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                        <CardContent className='p-1'>
                          <DetailRow
                            label={t('supplier')}
                            value={asset?.supplier}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('purchase_date')}
                            value={formatDate(asset?.purchase_date)}
                            isLoading={isLoading}
                          />
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Location Tab */}
              <TabsContent
                value='location'
                className='focus-visible:outline-none animate-in slide-in-from-bottom-2 duration-500'
              >
                <div className='max-w-2xl mx-auto space-y-3'>
                  <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                    <MapPin className='w-4 h-4 text-red-500' />{' '}
                    {t('location_details')}
                  </h3>
                  <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                    <CardContent className='p-1'>
                      <DetailRow
                        label={t('address')}
                        value={asset?.address}
                        isLoading={isLoading}
                      />
                      <DetailRow
                        label={t('department')}
                        value={asset?.department}
                        isLoading={isLoading}
                        icon={<Building2 className='w-3.5 h-3.5 mt-0.5' />}
                      />
                      <DetailRow
                        label={t('description')}
                        value={asset?.description}
                        isLoading={isLoading}
                        icon={<FileText className='w-3.5 h-3.5 mt-0.5' />}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* GL Accounts Tab */}
              <TabsContent
                value='accounts'
                className='focus-visible:outline-none animate-in slide-in-from-bottom-2 duration-500 space-y-6'
              >
                <div className='bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 rounded-lg p-4 flex items-start gap-3'>
                  <Info className='w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0' />
                  <p className='text-sm text-blue-800 dark:text-blue-300 leading-relaxed'>
                    {t('account_mapping_info')}
                  </p>
                </div>

                <div className='max-w-3xl mx-auto space-y-3'>
                  <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                    <Hash className='w-4 h-4 text-indigo-500' />{' '}
                    {t('account_mapping')}
                  </h3>
                  <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                    <CardContent className='p-1'>
                      <DetailRow
                        label={t('account_of_asset')}
                        value={asset?.account_of_asset_detail?.name}
                        isLoading={isLoading}
                      />
                      <DetailRow
                        label={t('account_modal_asset')}
                        value={asset?.account_modal_asset_detail?.name}
                        isLoading={isLoading}
                      />
                      <DetailRow
                        label={t('depreciation_expense_account')}
                        value={asset?.account_depreciation_expense_detail?.name}
                        isLoading={isLoading}
                      />
                      <DetailRow
                        label={t('accumulated_depreciation_account')}
                        value={
                          asset?.account_accumulated_depreciation_detail?.name
                        }
                        isLoading={isLoading}
                      />
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Depreciation Tab */}
              <TabsContent
                value='depreciation'
                className='focus-visible:outline-none animate-in slide-in-from-bottom-2 duration-500 space-y-8'
              >
                <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
                  <div className='space-y-3'>
                    <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                      <BarChart className='w-4 h-4 text-orange-500' />{' '}
                      {t('depreciation_information')}
                    </h3>
                    <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                      <CardContent className='p-1'>
                        <DetailRow
                          label={t('start_depreciation_date')}
                          value={formatDate(asset?.start_depreciation_date)}
                          isLoading={isLoading}
                        />
                        <DetailRow
                          label={t('monthly_depreciation_tax')}
                          value={formatCurrency(
                            asset?.monthly_depreciation_tax,
                          )}
                          isLoading={isLoading}
                        />
                      </CardContent>
                    </Card>
                  </div>

                  {(asset?.actual_hours_per_day ||
                    asset?.actual_days_per_week) && (
                    <div className='space-y-3'>
                      <h3 className='text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 uppercase tracking-wide'>
                        <Activity className='w-4 h-4 text-rose-500' />{' '}
                        {t('machine_information')}
                      </h3>
                      <Card className='border-stone-200 dark:border-stone-800 shadow-sm'>
                        <CardContent className='p-1'>
                          <DetailRow
                            label={t('actual_hours_per_day')}
                            value={asset?.actual_hours_per_day}
                            isLoading={isLoading}
                          />
                          <DetailRow
                            label={t('actual_days_per_week')}
                            value={asset?.actual_days_per_week}
                            isLoading={isLoading}
                          />
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default DetailModal;
