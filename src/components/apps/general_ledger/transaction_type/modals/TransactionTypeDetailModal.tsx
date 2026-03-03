'use client';

import { FileText, Hash, LayoutGrid } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import type {
  ModuleCategory,
  TransactionType,
} from '@/hooks/general_ledger/new/transaction_type/types';
import {
  GLJournalVoucherInfo,
  useGetJournalsByTransactionType,
} from '@/hooks/general_ledger/new/transaction_type/useGetJournalsByTransactionType';
import {
  TransactionNumberingInfo,
  useGetTransactionNumberingsByType,
} from '@/hooks/general_ledger/new/transaction_type/useGetTransactionNumberingsByType';
import { useGetTransactionTypeById } from '@/hooks/general_ledger/new/transaction_type/useGetTransactionTypeById';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

// ============================================================================
// TYPES
// ============================================================================

interface TransactionTypeDetailModalProps {
  id: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type TabId = 'overview' | 'journals' | 'transaction_numbering';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

// ============================================================================
// MODULE CATEGORY BADGE COLORS
// ============================================================================

const MODULE_BADGE_COLORS: Record<ModuleCategory, string> = {
  SALES:
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  PURCHASE:
    'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  CASH_BANK:
    'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  GENERAL_LEDGER:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  EXPENSE:
    'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400',
  BUDGET:
    'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
  PERIOD_END:
    'border-stone-200 bg-stone-50 text-stone-700 dark:border-stone-700 dark:bg-stone-900/30 dark:text-stone-400',
  INVENTORY:
    'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400',
  FIXED_ASSET:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  TAX: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
  HR: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
  MASTER_DATA:
    'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400',
};

// ============================================================================
// MODULE DESCRIPTIONS
// ============================================================================

const MODULE_DESCRIPTIONS: Record<ModuleCategory, string> = {
  SALES: 'Transaksi terkait penjualan barang/jasa kepada pelanggan',
  PURCHASE: 'Transaksi terkait pembelian barang/jasa dari pemasok',
  CASH_BANK: 'Transaksi terkait kas dan bank',
  GENERAL_LEDGER: 'Transaksi jurnal umum dan pencatatan akuntansi',
  EXPENSE: 'Transaksi terkait pengakuan beban dan biaya',
  BUDGET: 'Transaksi terkait anggaran dan pagu dana',
  PERIOD_END: 'Transaksi penutup periode dan depresiasi',
  INVENTORY: 'Transaksi terkait persediaan barang',
  FIXED_ASSET: 'Transaksi terkait aset tetap',
  TAX: 'Transaksi terkait perpajakan',
  HR: 'Transaksi terkait sumber daya manusia',
  MASTER_DATA: 'Transaksi terkait data master',
};

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
}

function DetailRow({ label, value, isLoading }: DetailRowProps) {
  return (
    <div className='grid grid-cols-3 gap-4 border-b border-stone-100 py-3 last:border-0 dark:border-stone-800'>
      <div className='text-sm font-medium text-stone-500 dark:text-stone-400'>
        {label}
      </div>
      <div className='col-span-2 text-sm font-semibold text-stone-800 dark:text-stone-200'>
        {isLoading ? <Skeleton className='h-5 w-3/4' /> : value}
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
    <div className='flex space-x-6 overflow-x-auto pb-px'>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex items-center gap-2 border-b-2 pb-3 text-sm font-medium transition-colors ${
            activeTab === tab.id
              ? 'border-orange-600 text-orange-600 dark:border-orange-500 dark:text-orange-500'
              : 'border-transparent text-stone-500 hover:text-stone-900 dark:text-stone-200'
          }`}
          type='button'
        >
          <tab.icon className='h-4 w-4' />
          <span className='whitespace-nowrap'>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

interface ModalHeaderProps {
  data?: TransactionType;
  isLoading: boolean;
  t: (key: string) => string;
}

function ModalHeader({ data, isLoading, t }: ModalHeaderProps) {
  return (
    <DialogHeader className='pb-4'>
      <div className='flex items-start justify-between gap-4'>
        <div className='space-y-1.5'>
          <DialogTitle className='text-xl'>
            {isLoading ? (
              <Skeleton className='h-7 w-48' />
            ) : (
              <div className='flex flex-col gap-2'>
                <div className='flex items-center gap-2.5'>
                  <span className='font-mono text-xl font-bold tracking-tight text-orange-600 dark:text-orange-500'>
                    {data?.id}
                  </span>
                  <span className='text-stone-300 dark:text-stone-700'>|</span>
                  <span className='text-stone-900 dark:text-stone-100'>
                    {data?.name}
                  </span>
                </div>
              </div>
            )}
          </DialogTitle>
          <DialogDescription className='text-stone-500 dark:text-stone-400'>
            {t('transaction_type_detail_description')}
          </DialogDescription>
        </div>
      </div>
    </DialogHeader>
  );
}

interface OverviewTabProps {
  data?: TransactionType;
  isLoading: boolean;
  t: (key: string) => string;
}

function OverviewTab({ data, isLoading, t }: OverviewTabProps) {
  return (
    <div className='space-y-6 rounded-lg border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      <div className='space-y-1'>
        <DetailRow
          label={t('code')}
          value={
            <span className='font-mono text-orange-600 dark:text-orange-500'>
              {data?.id}
            </span>
          }
          isLoading={isLoading}
        />
        <DetailRow label={t('name')} value={data?.name} isLoading={isLoading} />
        <DetailRow
          label={t('module')}
          value={
            data?.module_category ? (
              <div className='flex flex-col gap-2'>
                <Badge
                  variant='outline'
                  className={cn(
                    MODULE_BADGE_COLORS[data.module_category],
                    'w-fit',
                  )}
                >
                  {data.module_category.replace(/_/g, ' ')}
                </Badge>
                <span className='text-xs font-normal text-stone-600 dark:text-stone-400'>
                  {MODULE_DESCRIPTIONS[data.module_category]}
                </span>
              </div>
            ) : (
              '-'
            )
          }
          isLoading={isLoading}
        />
        <DetailRow
          label={t('status')}
          value={
            <Badge
              variant='outline'
              className={
                data?.is_active
                  ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400'
                  : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-700 dark:bg-stone-900/30 dark:text-stone-400'
              }
            >
              {data?.is_active ? t('active') : t('inactive')}
            </Badge>
          }
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}

interface JournalsTabProps {
  journals?: GLJournalVoucherInfo[];
  isLoading?: boolean;
  t: (key: string) => string;
}

function JournalsTab({ journals = [], isLoading, t }: JournalsTabProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
    }).format(amount);
  };

  return (
    <div className='relative overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      <ScrollArea className='w-full whitespace-nowrap'>
        <table className='w-full min-w-[700px] text-left text-sm'>
          <thead className='sticky top-0 z-10 bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-300'>
            <tr className='border-b border-stone-200 dark:border-stone-800 dark:bg-transparent'>
              <th className='w-32 px-4 py-3 font-semibold'>
                {t('transaction_no')}
              </th>
              <th className='w-28 px-4 py-3 font-semibold'>{t('date')}</th>
              <th className='px-4 py-3 font-semibold'>{t('description')}</th>
              <th className='w-24 px-4 py-3 font-semibold'>{t('status')}</th>
              <th className='w-32 px-4 py-3 text-right font-semibold'>
                {t('amount')}
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-stone-100 dark:divide-stone-800'>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr
                  key={`skeleton-${idx}`}
                  className='bg-white dark:bg-stone-950/50'
                >
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-24' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-20' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-40' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-16' />
                  </td>
                  <td className='px-4 py-3 text-right'>
                    <Skeleton className='ml-auto h-5 w-24' />
                  </td>
                </tr>
              ))
            ) : journals?.length ? (
              journals.map(journal => (
                <tr
                  key={journal.id}
                  className='transition-colors hover:bg-stone-50 dark:hover:bg-stone-900/50'
                >
                  <td className='px-4 py-3 font-mono font-medium text-orange-600 dark:text-orange-500'>
                    {journal.transaction_number}
                  </td>
                  <td className='px-4 py-3 text-stone-600 dark:text-stone-400'>
                    {formatDate(journal.trans_date)}
                  </td>
                  <td className='px-4 py-3 text-stone-900 dark:text-stone-100'>
                    {journal.description || '-'}
                  </td>
                  <td className='px-4 py-3'>
                    <Badge variant='outline'>{journal.status}</Badge>
                  </td>
                  <td className='px-4 py-3 text-right font-medium text-stone-900 dark:text-stone-100'>
                    {formatCurrency(journal.total_amount)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  className='px-4 py-8 text-center italic text-stone-500'
                >
                  {t('no_journals')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </div>
  );
}

interface TransactionNumberingTabProps {
  numberingRules?: TransactionNumberingInfo[];
  isLoading?: boolean;
  t: (key: string) => string;
}

function TransactionNumberingTab({
  numberingRules = [],
  isLoading,
  t,
}: TransactionNumberingTabProps) {
  const getFormatPreview = (rule: TransactionNumberingInfo) => {
    if (!rule.details || rule.details.length === 0) return '-';

    return rule.details
      .sort((a, b) => a.sequence - b.sequence)
      .map(detail => {
        switch (detail.component_type) {
          case 'STATIC_TEXT':
            return detail.static_value || '';
          case 'YEAR':
            return '{YEAR}';
          case 'MONTH':
            return '{MONTH}';
          case 'ROMAN_MONTH':
            return '{ROMAN_MONTH}';
          case 'COUNTER':
            return '{COUNTER}';
          default:
            return '';
        }
      })
      .join('');
  };

  return (
    <div className='relative overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      <ScrollArea className='w-full whitespace-nowrap'>
        <table className='w-full min-w-[600px] text-left text-sm'>
          <thead className='sticky top-0 z-10 bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-300'>
            <tr className='border-b border-stone-200 dark:border-stone-800 dark:bg-transparent'>
              <th className='w-48 px-4 py-3 font-semibold'>{t('name')}</th>
              <th className='px-4 py-3 font-semibold'>{t('format')}</th>
              <th className='w-32 px-4 py-3 font-semibold'>
                {t('counter_digit')}
              </th>
              <th className='w-24 px-4 py-3 font-semibold'>{t('status')}</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-stone-100 dark:divide-stone-800'>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <tr
                  key={`skeleton-${idx}`}
                  className='bg-white dark:bg-stone-950/50'
                >
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-32' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-48' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-16' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-16' />
                  </td>
                </tr>
              ))
            ) : numberingRules?.length ? (
              numberingRules.map(rule => (
                <tr
                  key={rule.id}
                  className='transition-colors hover:bg-stone-50 dark:hover:bg-stone-900/50'
                >
                  <td className='px-4 py-3 font-medium text-stone-900 dark:text-stone-100'>
                    {rule.name}
                  </td>
                  <td className='px-4 py-3 font-mono text-orange-600 dark:text-orange-500'>
                    {getFormatPreview(rule)}
                  </td>
                  <td className='px-4 py-3 font-mono text-stone-600 dark:text-stone-400'>
                    {rule.counter_digit}
                  </td>
                  <td className='px-4 py-3'>
                    <Badge
                      variant='outline'
                      className={
                        !rule.is_suspended && !rule.is_deleted
                          ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : 'border-stone-200 bg-stone-50 text-stone-600 dark:border-stone-700 dark:bg-stone-900/30 dark:text-stone-400'
                      }
                    >
                      {!rule.is_suspended && !rule.is_deleted
                        ? t('active')
                        : t('inactive')}
                    </Badge>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={4}
                  className='px-4 py-8 text-center italic text-stone-500'
                >
                  {t('no_transaction_numbering')}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const TransactionTypeDetailModal: React.FC<TransactionTypeDetailModalProps> = ({
  id,
  open,
  onOpenChange,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const { t } = useTranslation();

  const { data, isLoading } = useGetTransactionTypeById(id || '', {
    enabled: !!id && open,
  });

  const { data: journals, isLoading: journalsLoading } =
    useGetJournalsByTransactionType(id || '', {
      enabled: !!id && open,
    });

  const { data: numberingRules, isLoading: numberingLoading } =
    useGetTransactionNumberingsByType(id || '', {
      enabled: !!id && open,
    });

  const TABS: TabConfig[] = [
    { id: 'overview', label: t('overview'), icon: LayoutGrid },
    { id: 'journals', label: t('journals'), icon: FileText },
    {
      id: 'transaction_numbering',
      label: t('transaction_numbering'),
      icon: Hash,
    },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab data={data ?? undefined} isLoading={isLoading} t={t} />
        );
      case 'journals':
        return (
          <JournalsTab journals={journals} isLoading={journalsLoading} t={t} />
        );
      case 'transaction_numbering':
        return (
          <TransactionNumberingTab
            numberingRules={numberingRules}
            isLoading={numberingLoading}
            t={t}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[calc(100vh-3rem)] w-full max-w-4xl flex-col overflow-hidden bg-white p-0 dark:bg-stone-950'>
        {/* Header Section */}
        <div className='flex flex-col border-b border-stone-200 bg-white p-6 pb-0 dark:border-stone-800 dark:bg-stone-950'>
          <ModalHeader data={data ?? undefined} isLoading={isLoading} t={t} />
          <TabNavigation
            tabs={TABS}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />
        </div>

        {/* Content Section */}
        <ScrollArea className='flex-1 overflow-auto bg-stone-50/50 p-6 pt-2 dark:bg-stone-950'>
          {renderTabContent()}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default TransactionTypeDetailModal;
