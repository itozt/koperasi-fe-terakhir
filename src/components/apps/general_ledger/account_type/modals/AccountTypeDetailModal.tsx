'use client';

import { FileText, History, LayoutGrid, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountType } from '@/hooks/general_ledger/new/account_type/types';
import { useGetAccountTypeById } from '@/hooks/general_ledger/new/account_type/useGetAccountTypeById';
import {
  GLAccountInfo,
  useGetGLAccountsByAccountType,
} from '@/hooks/general_ledger/new/account_type/useGetGLAccountsByAccountType';
import {
  GLJournalVoucherInfo,
  useGetJournalsByAccountType,
} from '@/hooks/general_ledger/new/account_type/useGetJournalsByAccountType';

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

interface AccountTypeDetailModalProps {
  id: string | number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type TabId = 'overview' | 'groups' | 'coas' | 'journals';

interface TabConfig {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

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
  data?: AccountType;
  coaCount?: number;
  journalCount?: number;
}

function TabNavigation({
  tabs,
  activeTab,
  onTabChange,
  coaCount,
  journalCount,
}: TabNavigationProps) {
  const getTabLabel = (tab: TabConfig) => {
    if (tab.id === 'coas') {
      return `${tab.label} (${coaCount || 0})`;
    }
    if (tab.id === 'journals') {
      return `${tab.label} (${journalCount || 0})`;
    }
    return tab.label;
  };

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
          <span className='whitespace-nowrap'>{getTabLabel(tab)}</span>
        </button>
      ))}
    </div>
  );
}

interface ModalHeaderProps {
  data?: AccountType;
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
                    {data?.name_id}
                  </span>
                  {data?.is_deleted && (
                    <Badge className='inline-flex items-center bg-red-100 text-red-800 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400'>
                      <Trash2 className='mr-1 h-3 w-3' />
                      {t('deleted')}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </DialogTitle>
          <DialogDescription className='text-stone-500 dark:text-stone-400'>
            {t('account_type_detail_description')}
          </DialogDescription>
        </div>
      </div>
    </DialogHeader>
  );
}

interface OverviewTabProps {
  data?: AccountType;
  isLoading: boolean;
  t: (key: string) => string;
}

function OverviewTab({ data, isLoading, t }: OverviewTabProps) {
  return (
    <div className='space-y-6 rounded-lg border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      <div className='space-y-1'>
        <DetailRow
          label={t('code')}
          value={<span className='font-mono'>{data?.id}</span>}
          isLoading={isLoading}
        />
        <DetailRow
          label={t('name')}
          value={data?.name_id}
          isLoading={isLoading}
        />
        <DetailRow
          label={t('normal_balance')}
          value={
            <Badge variant='outline' className='font-mono'>
              {data?.normal_balance
                ? t(data.normal_balance.toLowerCase())
                : '-'}
            </Badge>
          }
          isLoading={isLoading}
        />
        <DetailRow
          label={t('report_type')}
          value={
            <Badge variant='outline' className='font-mono'>
              {data?.report_type ? t(data.report_type.toLowerCase()) : '-'}
            </Badge>
          }
          isLoading={isLoading}
        />
        <DetailRow
          label={t('allow_multicurrency')}
          value={data?.allow_multicurrency ? t('yes') : t('no')}
          isLoading={isLoading}
        />
        <DetailRow
          label={t('subledger_requirement')}
          value={
            data?.subledger_requirement
              ? t(data.subledger_requirement.toLowerCase())
              : '-'
          }
          isLoading={isLoading}
        />
        <DetailRow
          label={t('is_cash_bank')}
          value={data?.is_cash_bank ? t('yes') : t('no')}
          isLoading={isLoading}
        />
        <DetailRow
          label={t('is_closed_at_year_end')}
          value={data?.is_closed_at_year_end ? t('yes') : t('no')}
          isLoading={isLoading}
        />

        {data?.is_deleted && (
          <DetailRow
            label={t('status')}
            value={
              <span className='inline-flex animate-pulse items-center rounded-full border border-red-200 bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400'>
                {t('deleted')}
              </span>
            }
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
}

interface CoasTabProps {
  coas?: GLAccountInfo[];
  defaultNormalBalance?: string;
  isLoading?: boolean;
  t: (key: string) => string;
}

// Helper function untuk render indentasi berdasarkan depth level
function renderIndentation(depth?: number) {
  if (!depth || depth === 0) return null;
  // Return visual indentation dengan spacing saja (tanpa garis)
  return <span className='mr-2' style={{ marginLeft: `${depth * 1.25}rem` }} />;
}

// Helper function to format currency
function formatCurrency(amount: number | string) {
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
  }).format(numAmount);
}

function CoasTab({ coas, isLoading, t }: CoasTabProps) {
  return (
    <div className='relative overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      <ScrollArea className='w-full whitespace-nowrap'>
        <table className='w-full min-w-[600px] text-left text-sm'>
          <thead className='sticky top-0 z-10 bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-300'>
            <tr className='border-b border-stone-200 dark:border-stone-800 dark:bg-transparent'>
              <th className='w-32 px-4 py-3 font-semibold'>{t('number')}</th>
              <th className='px-4 py-3 font-semibold'>{t('name')}</th>
              <th className='w-40 px-4 py-3 text-right font-semibold'>
                {t('current_balance')}
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-stone-100 dark:divide-stone-800'>
            {isLoading ? (
              // Skeleton Loading Rows
              Array.from({ length: 5 }).map((_, idx) => (
                <tr
                  key={`skeleton-${idx}`}
                  className='bg-white dark:bg-stone-950/50'
                >
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-24' />
                  </td>
                  <td className='px-4 py-3'>
                    <Skeleton className='h-5 w-48' />
                  </td>
                  <td className='px-4 py-3 text-right'>
                    <Skeleton className='ml-auto h-5 w-24' />
                  </td>
                </tr>
              ))
            ) : coas?.length ? (
              coas.map(coa => {
                const isHeader = coa.is_header;
                const depth = coa.depth_level || 0;
                // Indentation calculation: 1.25rem per depth level
                const paddingLeft = `${depth * 1.5}rem`;

                return (
                  <tr
                    key={coa.id}
                    className={`transition-colors ${
                      isHeader
                        ? 'bg-stone-50/70 hover:bg-stone-100 dark:bg-stone-900/20 dark:hover:bg-stone-900/40'
                        : 'hover:bg-stone-50 dark:hover:bg-stone-900/50'
                    }`}
                  >
                    <td
                      className={`px-4 py-3 font-mono font-medium ${
                        isHeader
                          ? 'text-orange-700 dark:text-orange-400'
                          : 'text-orange-600 dark:text-orange-500'
                      }`}
                    >
                      <div className='flex items-center'>
                        {isHeader && (
                          <span className='mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-orange-100 text-xs font-bold text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'>
                            H
                          </span>
                        )}
                        {coa.account_no}
                      </div>
                    </td>
                    <td
                      className={`px-4 py-3 ${
                        isHeader
                          ? 'font-semibold text-stone-900 dark:text-stone-50'
                          : 'font-medium text-stone-900 dark:text-stone-100'
                      }`}
                    >
                      <div
                        className='flex items-center'
                        style={{ paddingLeft }}
                      >
                        {depth > 0 && renderIndentation(depth)}
                        <span>{coa.name}</span>
                      </div>
                    </td>
                    <td className='px-4 py-3 text-right font-mono font-medium text-stone-600 dark:text-stone-400'>
                      {formatCurrency(coa.current_balance)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <EmptyTableRow message={t('no_accounts')} colSpan={3} />
            )}
          </tbody>
        </table>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </div>
  );
}

interface JournalsTabProps {
  journals?: GLJournalVoucherInfo[];
  isLoading?: boolean;
  t: (key: string) => string;
}

function JournalsTab({ journals, isLoading, t }: JournalsTabProps) {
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
                    <Badge
                      variant='outline'
                      className='border-stone-200 text-stone-600 dark:border-stone-700 dark:text-stone-400'
                    >
                      {journal.status}
                    </Badge>
                  </td>
                  <td className='px-4 py-3 text-right font-medium text-stone-900 dark:text-stone-100'>
                    {formatCurrency(journal.total_amount)}
                  </td>
                </tr>
              ))
            ) : (
              <EmptyTableRow message={t('no_journals')} colSpan={5} />
            )}
          </tbody>
        </table>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </div>
  );
}

function EmptyTableRow({
  message,
  colSpan,
}: {
  message: string;
  colSpan: number;
}) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className='px-4 py-8 text-center italic text-stone-500'
      >
        {message}
      </td>
    </tr>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const AccountTypeDetailModal: React.FC<AccountTypeDetailModalProps> = ({
  id,
  open,
  onOpenChange,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const { t } = useTranslation();

  const { data, isLoading } = useGetAccountTypeById(id ? String(id) : '', {
    enabled: !!id && open,
    params: { include_deleted: true },
  });

  // Fetch GL Accounts (COA)
  const { data: coaData, isLoading: coaLoading } =
    useGetGLAccountsByAccountType(id ? String(id) : '', {
      enabled: !!id && open,
    });

  // Fetch Journals
  const { data: journalData, isLoading: journalLoading } =
    useGetJournalsByAccountType(id ? String(id) : '', {
      enabled: !!id && open,
    });

  const TABS: TabConfig[] = [
    { id: 'overview', label: t('overview'), icon: LayoutGrid },
    { id: 'coas', label: t('accounts'), icon: FileText },
    { id: 'journals', label: t('journals'), icon: History },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewTab data={data ?? undefined} isLoading={isLoading} t={t} />
        );
      case 'coas':
        return (
          <CoasTab
            coas={coaData}
            defaultNormalBalance={data?.normal_balance}
            isLoading={coaLoading}
            t={t}
          />
        );
      case 'journals':
        return (
          <JournalsTab
            journals={journalData}
            isLoading={journalLoading}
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
            data={data ?? undefined}
            coaCount={coaData?.length}
            journalCount={journalData?.length}
          />
        </div>

        {/* Content Section */}
        <ScrollArea className='flex-1 bg-stone-50/50 p-6 dark:bg-stone-950 overflow-auto pt-2'>
          {renderTabContent()}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default AccountTypeDetailModal;
