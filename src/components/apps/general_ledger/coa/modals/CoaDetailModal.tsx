'use client';

import dayjs from 'dayjs';
import {
  Banknote,
  FileText,
  FolderTree,
  LayoutGrid,
  TrendingUp,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import {
  useGetAllGLAccounts,
  useGetGLAccountById,
} from '@/hooks/general_ledger/new/gl_account';
import { GLAccount } from '@/hooks/general_ledger/new/gl_account/types';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

import { formatBalance } from '@/helpers/utils/general_ledger/coa';

// ============================================================================
// TYPES
// ============================================================================

interface CoaDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  id: number | null;
}

type TabId = 'overview' | 'hierarchy';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface SectionHeaderProps {
  title: string;
  icon?: React.ComponentType<{ className?: string }>;
}

function SectionHeader({ title, icon: Icon }: SectionHeaderProps) {
  return (
    <div className='mb-4 flex items-center gap-2 border-b border-stone-100 pb-2 dark:border-stone-800'>
      {Icon && <Icon className='h-4 w-4 text-orange-500' />}
      <h3 className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
        {title}
      </h3>
    </div>
  );
}

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
  className?: string;
  valueClassName?: string;
}

function DetailRow({
  label,
  value,
  isLoading,
  className,
  valueClassName,
}: DetailRowProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-between py-2',
        'border-b border-stone-100 last:border-0 dark:border-stone-800',
        className,
      )}
    >
      <div className='shrink-0 text-sm font-medium text-stone-500 dark:text-stone-400'>
        {label}
      </div>
      <div
        className={cn(
          'text-right text-sm font-medium text-stone-900 dark:text-stone-100',
          valueClassName,
        )}
      >
        {isLoading ? <Skeleton className='h-5 w-32' /> : value}
      </div>
    </div>
  );
}

interface TabNavigationProps {
  tabs: TabConfig[];
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

function TabNavigation({ tabs, activeTab, onTabChange }: TabNavigationProps) {
  return (
    <div className='flex space-x-1 rounded-lg bg-stone-100 p-1 dark:bg-stone-900'>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            'flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-all',
            activeTab === tab.id
              ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
              : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200',
          )}
          type='button'
        >
          <tab.icon className='h-4 w-4' />
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

// ============================================================================
// TABS CONTENT COMPONENTS
// ============================================================================

interface OverviewTabProps {
  data?: GLAccount;
  isLoading: boolean;
  t: (key: string) => string;
}

function OverviewTab({ data, isLoading, t }: OverviewTabProps) {
  return (
    <div className='grid gap-6 md:grid-cols-2'>
      {/* 1. General Info */}
      <div className='space-y-6 md:col-span-2'>
        <div className='rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
          <SectionHeader title={t('general_information')} icon={FileText} />
          <div className='grid gap-x-8 gap-y-2 md:grid-cols-2'>
            <div className='space-y-1'>
              <DetailRow
                label={t('account_number')}
                value={
                  <span className='font-bold text-stone-900 dark:text-stone-100'>
                    {data?.account_no}
                  </span>
                }
                isLoading={isLoading}
              />
              <DetailRow
                label={t('name')}
                value={data?.name}
                isLoading={isLoading}
              />
              <DetailRow
                label={t('account_type')}
                value={
                  <Badge variant='outline' className='text-xs'>
                    {data?.account_type_id}
                  </Badge>
                }
                isLoading={isLoading}
              />
            </div>
            <div className='space-y-1'>
              <DetailRow
                label={t('currency')}
                value={
                  <Badge
                    variant={data?.currency_id === 50 ? 'secondary' : 'default'}
                    className='text-xs'
                  >
                    {data?.currency_id === 50
                      ? 'IDR'
                      : data?.currency_id === 51
                        ? 'USD'
                        : `#${data?.currency_id}`}
                  </Badge>
                }
                isLoading={isLoading}
              />
              {data?.auto_number_id && (
                <DetailRow
                  label={t('auto_number_id')}
                  value={
                    <Badge
                      variant='outline'
                      className='bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300'
                    >
                      #{data.auto_number_id}
                    </Badge>
                  }
                  isLoading={isLoading}
                />
              )}
              <DetailRow
                label={t('description')}
                value={data?.description || '-'}
                isLoading={isLoading}
                className='items-baseline'
                valueClassName='max-w-[200px] text-right truncate'
              />
            </div>
          </div>

          {/* Flags / Status */}
          {!isLoading && data && (
            <div className='mt-4 flex flex-wrap gap-2'>
              {data.is_header && (
                <Badge
                  variant='secondary'
                  className='bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800'
                >
                  <FolderTree className='mr-1.5 h-3 w-3' />
                  {t('header_account')}
                </Badge>
              )}
              {data.is_fiscal && (
                <Badge
                  variant='secondary'
                  className='bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800'
                >
                  <FileText className='mr-1.5 h-3 w-3' />
                  {t('fiscal')}
                </Badge>
              )}
              {data.account_type_id === 'CASH_BANK' && (
                <Badge
                  variant='secondary'
                  className='bg-green-50 text-green-700 border-green-100 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800'
                >
                  <Banknote className='mr-1.5 h-3 w-3' />
                  {t('cash_bank')}
                </Badge>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 2. Financials */}
      <div className='rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <SectionHeader title={t('financial_information')} icon={TrendingUp} />
        <div className='space-y-4'>
          <div className='flex flex-col gap-1 rounded-lg bg-stone-50 p-4 dark:bg-stone-900'>
            <span className='text-xs font-medium text-stone-500 dark:text-stone-400'>
              {t('current_balance')}
            </span>
            <span
              className={cn(
                'text-2xl font-bold tracking-tight',
                parseFloat(data?.current_balance || '0') < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-stone-900 dark:text-stone-100',
              )}
            >
              {formatBalance(data?.current_balance || '0')}
            </span>
          </div>
          <div className='space-y-1'>
            <DetailRow
              label={t('opening_balance')}
              value={formatBalance(data?.opening_balance || '0')}
              isLoading={isLoading}
              valueClassName=''
            />
            <DetailRow
              label={t('as_of_date')}
              value={
                data?.as_of_date
                  ? dayjs(data.as_of_date).format('DD MMM YYYY')
                  : '-'
              }
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>

      {/* 3. Metadata & Parent */}
      <div className='rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <SectionHeader title={t('system_information')} />
        <div className='space-y-1'>
          <DetailRow
            label={t('parent_account')}
            value={
              data?.parent ? (
                <div className='flex items-center justify-end gap-2'>
                  <span className='text-xs text-stone-500'>
                    {data.parent.name}
                  </span>
                  <Badge variant='outline'>{data.parent.account_no}</Badge>
                </div>
              ) : (
                <span className='italic text-stone-400'>
                  {t('root_account')}
                </span>
              )
            }
            isLoading={isLoading}
          />
          <DetailRow
            label={t('created_at')}
            value={
              data?.created_at
                ? dayjs(data.created_at).format('DD MMM YYYY, HH:mm')
                : '-'
            }
            isLoading={isLoading}
            valueClassName='text-xs'
          />
          <DetailRow
            label={t('last_updated')}
            value={
              data?.updated_at
                ? dayjs(data.updated_at).format('DD MMM YYYY, HH:mm')
                : '-'
            }
            isLoading={isLoading}
            valueClassName='text-xs'
          />
        </div>
      </div>
    </div>
  );
}

interface HierarchyTabProps {
  coa: GLAccount | undefined;
  hierarchyPath: GLAccount[];
  descendants: GLAccount[];
  t: (key: string) => string;
}

function HierarchyTab({
  coa,
  hierarchyPath,
  descendants,
  t,
}: HierarchyTabProps) {
  if (!coa) return null;

  return (
    <div className='rounded-xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      <SectionHeader title={t('account_hierarchy')} icon={FolderTree} />

      {hierarchyPath.length > 0 ? (
        <div className='relative ml-2 space-y-0'>
          {/* Ancestors */}
          {hierarchyPath.slice(0, -1).map(item => (
            <div
              key={item.id}
              className='relative z-10 flex items-center gap-4 pb-6 last:pb-0'
            >
              {/* Node Dot */}
              <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-white text-xs font-bold text-stone-400 shadow-sm dark:border-stone-700 dark:bg-stone-900'>
                {item.depth_level}
              </div>
              {/* Content */}
              <div className='flex items-center gap-3'>
                <span className='text-sm font-semibold text-stone-500 hover:text-orange-600 transition-colors cursor-default dark:text-stone-400'>
                  {item.account_no}
                </span>
                <span className='text-sm text-stone-600 dark:text-stone-400'>
                  {item.name}
                </span>
              </div>
            </div>
          ))}

          {/* Current (Active) */}
          <div className='relative z-10 flex items-center gap-4 py-2'>
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4 border-orange-50 bg-orange-500 text-sm font-bold text-white shadow-md dark:border-orange-900/50 dark:bg-orange-600'>
              {coa.depth_level}
            </div>
            <div className='flex flex-1 flex-col rounded-lg border border-orange-200 bg-orange-50/50 p-3 shadow-sm dark:border-orange-900/50 dark:bg-orange-950/20'>
              <div className='flex items-center justify-between'>
                <div>
                  <div className='flex items-center gap-2'>
                    <span className='text-lg font-bold text-orange-700 dark:text-orange-400'>
                      {coa.account_no}
                    </span>
                    <Badge className='bg-orange-500 hover:bg-orange-600 border-none'>
                      {t('current')}
                    </Badge>
                  </div>
                  <p className='text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {coa.name}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Children / Descendants */}
          {descendants.length > 0 && (
            <div className='ml-5 mt-6 border-l-2 border-dashed border-stone-200 pl-8 pt-1 dark:border-stone-800'>
              <h4 className='mb-3 text-[10px] font-bold uppercase tracking-widest text-stone-400'>
                {t('children_accounts')} ({descendants.length})
              </h4>
              <div className='space-y-3'>
                {descendants.map(child => (
                  <div key={child.id} className='flex items-center gap-3 group'>
                    <div className='h-1.5 w-1.5 rounded-full bg-stone-300 transition-colors group-hover:bg-orange-400 dark:bg-stone-700' />
                    <span className='text-sm font-medium text-stone-700 group-hover:text-stone-900 dark:text-stone-300 dark:group-hover:text-stone-100'>
                      {child.account_no}
                    </span>
                    <span className='text-sm text-stone-500 group-hover:text-stone-700 dark:text-stone-500'>
                      {child.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className='py-8 text-center text-stone-500 italic'>
          {t('no_hierarchy_relationship')}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CoaDetailModal: React.FC<CoaDetailModalProps> = ({
  open,
  onOpenChange,
  id,
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  // Fetch Detail
  const { data: coa, isLoading: isLoadingDetail } = useGetGLAccountById(id!, {
    enabled: !!id && open,
  });

  // Fetch All for Hierarchy
  const { data: allCoa } = useGetAllGLAccounts({
    per_page: 'all', // Fetch all for tree construction
  });

  // Compute Hierarchy Path
  const hierarchyPath = useMemo(() => {
    if (!coa || !allCoa?.data) return [];

    const path = [];
    const current = coa;

    // Add current node first
    path.unshift(current);

    // Trace back parents
    let parentId = current.parent_id;
    while (parentId) {
      const parent = allCoa.data.find(c => c.id === parentId);
      if (parent) {
        path.unshift(parent);
        parentId = parent.parent_id;
      } else {
        break;
      }
    }
    return path;
  }, [coa, allCoa]);

  // Tree Type
  interface CoaTreeItem extends GLAccount {
    children?: CoaTreeItem[];
  }

  // Compute Descendants Tree
  const descendants = useMemo(() => {
    if (!coa || !allCoa?.data) return [];

    const buildTree = (parentId: number): CoaTreeItem[] => {
      const children = allCoa.data.filter(c => c.parent_id === parentId);
      return children.map(child => ({
        ...child,
        children: buildTree(child.id),
      }));
    };

    return buildTree(coa.id);
  }, [coa, allCoa]);

  const TABS: TabConfig[] = [
    { id: 'overview', label: t('overview'), icon: LayoutGrid },
    { id: 'hierarchy', label: t('hierarchy'), icon: FolderTree },
  ];

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[calc(100vh-3rem)] w-full max-w-3xl flex-col overflow-hidden bg-white p-0 dark:bg-stone-950'>
        {/* Header Section */}
        <div className='flex flex-col border-b border-stone-200 bg-white px-6 py-5 pb-0 dark:border-stone-800 dark:bg-stone-950'>
          <DialogHeader className='mb-5'>
            <div className='flex items-start justify-between'>
              <div className='space-y-1'>
                <DialogTitle className='flex items-center gap-3 text-xl'>
                  {isLoadingDetail ? (
                    <Skeleton className='h-8 w-48' />
                  ) : (
                    <>
                      <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'>
                        <FileText className='h-6 w-6' />
                      </div>
                      <div className='flex flex-col'>
                        <span className='font-bold text-stone-900 dark:text-stone-50'>
                          {t('account_details')}
                        </span>
                        <span className='text-sm font-medium text-stone-500 dark:text-stone-400'>
                          {coa?.account_no} - {coa?.name}
                        </span>
                      </div>
                    </>
                  )}
                </DialogTitle>
                <DialogDescription className='hidden'>
                  {t('coa_details_description')}
                </DialogDescription>
              </div>
              <div className='flex items-center gap-2'>
                {coa?.is_deleted && (
                  <Badge variant='destructive'>{t('deleted')}</Badge>
                )}
                {coa?.is_suspended && (
                  <Badge
                    variant='secondary'
                    className='bg-stone-100 text-stone-600'
                  >
                    {t('suspended')}
                  </Badge>
                )}
              </div>
            </div>
          </DialogHeader>

          <TabNavigation
            tabs={TABS}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
          <div className='h-4'></div>
        </div>

        {/* Content Section */}
        <ScrollArea className='flex-1 bg-stone-50/50 p-6 dark:bg-stone-950/50'>
          {activeTab === 'overview' && (
            <OverviewTab
              data={coa ?? undefined}
              isLoading={isLoadingDetail}
              t={t}
            />
          )}

          {activeTab === 'hierarchy' && (
            <HierarchyTab
              coa={coa ?? undefined}
              hierarchyPath={hierarchyPath}
              descendants={descendants}
              t={t}
            />
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default CoaDetailModal;
