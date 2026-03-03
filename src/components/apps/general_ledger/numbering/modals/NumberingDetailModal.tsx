'use client';

import { Calendar, Hash, Tag } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { generateNumberingPreview } from '@/lib/utils/numbering';
import type {
  AutoNumberType,
  ComponentType,
} from '@/hooks/general_ledger/new/transaction_numbering/types';
import { useGetTransactionNumberingById } from '@/hooks/general_ledger/new/transaction_numbering/useGetTransactionNumberingById';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { CounterMonitoringTab } from './CounterMonitoringTab';
import { UsageHistoryTab } from './UsageHistoryTab';

// ============================================================================
// CONSTANTS
// ============================================================================

const AUTO_NUMBER_TYPE_LABELS: Record<AutoNumberType, string> = {
  D: 'Reset Setiap Hari',
  M: 'Reset Setiap Bulan',
  Y: 'Reset Setiap Tahun',
  C: 'Tidak Reset (Continuous)',
};

const COMPONENT_TYPE_LABELS: Record<ComponentType, string> = {
  STATIC_TEXT: 'Teks Tetap',
  YEAR: 'Tahun (4 Digit)',
  MONTH: 'Bulan (2 Digit)',
  DAY: 'Tanggal (2 Digit)',
  COUNTER: 'Nomor Urut',
  ROMAN_MONTH: 'Bulan (Romawi)',
};

interface NumberingDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pkid: number | null;
}

const NumberingDetailModal: React.FC<NumberingDetailModalProps> = ({
  open,
  onOpenChange,
  pkid,
}) => {
  const { t } = useTranslation();

  const { data: item, isLoading } = useGetTransactionNumberingById(pkid || 0);

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[85vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[800px]'>
        {/* Sticky Header */}
        <DialogHeader className='flex-none border-b border-stone-100 bg-white px-6 py-4 dark:border-stone-800 dark:bg-stone-950'>
          <DialogTitle className='flex items-center gap-2 text-xl font-bold text-stone-900 dark:text-stone-100'>
            <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'>
              <Hash className='h-5 w-5' />
            </div>
            {t('numbering_detail')}
          </DialogTitle>
        </DialogHeader>

        {/* Content */}
        {isLoading ? (
          <div className='flex flex-col gap-6 p-6'>
            <Skeleton className='h-8 w-2/3' />
            <Skeleton className='h-64 w-full' />
          </div>
        ) : item ? (
          <Tabs
            defaultValue='detail'
            className='flex flex-1 flex-col overflow-hidden'
          >
            <div className='px-6 pt-2 border-b border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/20'>
              <TabsList className='grid w-full grid-cols-3 mb-2'>
                <TabsTrigger value='detail'>
                  {t('detail_structure')}
                </TabsTrigger>
                <TabsTrigger value='monitoring'>
                  {t('monitoring_counters')}
                </TabsTrigger>
                <TabsTrigger value='usage'>{t('usage_history')}</TabsTrigger>
              </TabsList>
            </div>

            <div className='flex-1 overflow-y-auto bg-stone-50/30 p-6 dark:bg-stone-900/10'>
              <TabsContent value='detail' className='mt-0 space-y-8'>
                {/* 1. Header Info Section */}
                <div className='flex items-start justify-between gap-4'>
                  <div>
                    <h2 className='text-2xl font-bold leading-tight text-stone-900 dark:text-stone-100'>
                      {item.name}
                    </h2>
                    <p className='mt-1 text-sm text-stone-500 dark:text-stone-400'>
                      {t('transaction_numbering_structure')}
                    </p>
                  </div>
                  <Badge
                    className={`px-3 py-1 text-xs font-semibold shadow-sm ${
                      item.is_suspended
                        ? 'border-orange-200 bg-orange-100 text-orange-700 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                        : 'border-green-200 bg-green-100 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-300'
                    }`}
                  >
                    {item.is_suspended ? t('suspended') : t('active')}
                  </Badge>
                </div>

                {/* 2. Format Preview Section (Prominent) */}
                <div className='relative overflow-hidden rounded-xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                  <div className='mb-2 flex items-center justify-between'>
                    <h3 className='flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-500'>
                      <Tag className='h-3 w-3' />
                      {t('format_example')}
                    </h3>
                    <Badge
                      variant='outline'
                      className='bg-stone-50 font-mono text-[10px] text-stone-600 dark:bg-stone-900 dark:text-stone-400'
                    >
                      {new Date().toLocaleDateString()}
                    </Badge>
                  </div>
                  <div className='flex items-center justify-center rounded-lg bg-stone-50 py-4 dark:bg-stone-900/50'>
                    <p className='font-mono text-3xl font-bold tracking-widest text-stone-900 dark:text-stone-100'>
                      {generateNumberingPreview(
                        item.details,
                        item.counter_digit,
                      )}
                    </p>
                  </div>
                  <div className='mt-2 text-center text-[10px] text-stone-400'>
                    * {t('preview_based_on_current_date')}
                  </div>
                </div>

                {/* 3. Transaction & Configuration Info */}
                <div className='grid gap-4 md:grid-cols-2'>
                  {/* Transaction Type Card */}
                  <div className='rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                    <div className='mb-3 flex items-center gap-2 border-b border-stone-100 pb-2 dark:border-stone-800'>
                      <div className='flex h-6 w-6 items-center justify-center rounded bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'>
                        <Tag className='h-3 w-3' />
                      </div>
                      <h3 className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                        {t('transaction_type')}
                      </h3>
                    </div>
                    <div className='space-y-3 text-sm'>
                      <div>
                        <p className='text-xs text-stone-500 mb-0.5'>
                          {t('name')}
                        </p>
                        <p className='font-medium text-stone-900 dark:text-stone-200'>
                          {item.transaction_type?.name || '-'}
                        </p>
                      </div>
                      <div className='grid grid-cols-2 gap-2'>
                        <div>
                          <p className='text-xs text-stone-500 mb-0.5'>
                            {t('module_category')}
                          </p>
                          <Badge
                            variant='secondary'
                            className='text-[10px] font-normal'
                          >
                            {item.transaction_type?.module_category || '-'}
                          </Badge>
                        </div>
                        <div>
                          <p className='text-xs text-stone-500 mb-0.5'>
                            {t('id')}
                          </p>
                          <code className='rounded bg-stone-100 px-1 py-0.5 text-[10px] text-stone-700 dark:bg-stone-800 dark:text-stone-300'>
                            {item.transaction_type?.id ||
                              item.transaction_type_id}
                          </code>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Settings Card */}
                  <div className='rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                    <div className='mb-3 flex items-center gap-2 border-b border-stone-100 pb-2 dark:border-stone-800'>
                      <div className='flex h-6 w-6 items-center justify-center rounded bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'>
                        <Calendar className='h-3 w-3' />
                      </div>
                      <h3 className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                        {t('configuration')}
                      </h3>
                    </div>
                    <div className='space-y-4'>
                      <div className='flex items-center justify-between'>
                        <span className='text-xs text-stone-500'>
                          {t('reset_period')}
                        </span>
                        <span className='text-sm font-medium text-stone-900 dark:text-stone-100'>
                          {AUTO_NUMBER_TYPE_LABELS[item.auto_number_type]}
                        </span>
                      </div>
                      <div className='flex items-center justify-between'>
                        <span className='text-xs text-stone-500'>
                          {t('counter_digit')}
                        </span>
                        <div className='text-right'>
                          <span className='block text-sm font-medium text-stone-900 dark:text-stone-100'>
                            {item.counter_digit} {t('digits')}
                          </span>
                          <span className='text-[10px] text-stone-400 font-mono'>
                            (000...1)
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Format Structure Visualization */}
                <div className='rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
                  <div className='mb-6 flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <div className='h-2 w-2 rounded-full bg-orange-500 shadow-sm' />
                      <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                        {t('format_structure')}
                      </h3>
                    </div>
                    <Badge variant='outline' className='text-[10px]'>
                      {item.details?.length || 0} {t('components')}
                    </Badge>
                  </div>

                  <div className='relative ml-2 space-y-0'>
                    {item.details?.map((detail, idx) => (
                      <div
                        key={idx}
                        className='group relative flex gap-4 pb-8 last:pb-0'
                      >
                        {/* Timeline Line */}
                        {idx !== (item.details?.length || 0) - 1 && (
                          <div className='absolute left-[11px] top-8 bottom-0 w-[2px] bg-stone-100 group-hover:bg-orange-100 transition-colors dark:bg-stone-800 dark:group-hover:bg-orange-900/20' />
                        )}

                        {/* Number Node */}
                        <div className='relative z-10 flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 border-white bg-stone-100 text-[10px] font-bold text-stone-500 shadow-sm ring-1 ring-stone-100 transition-all group-hover:bg-orange-500 group-hover:text-white group-hover:ring-orange-200 dark:border-stone-950 dark:bg-stone-800 dark:ring-stone-800 dark:group-hover:bg-orange-500'>
                          {detail.sequence}
                        </div>

                        {/* Content Card */}
                        <div className='flex-1 rounded-lg border border-stone-100 bg-stone-50/50 p-3 transition-all group-hover:-translate-y-0.5 group-hover:border-orange-200 group-hover:bg-orange-50/20 group-hover:shadow-sm dark:border-stone-800 dark:bg-stone-900/50 dark:group-hover:border-orange-900/50 dark:group-hover:bg-orange-900/10'>
                          <div className='flex items-center justify-between mb-1'>
                            <span className='text-[10px] font-bold uppercase tracking-wider text-stone-400 group-hover:text-orange-600/70 transition-colors dark:group-hover:text-orange-400/70'>
                              {COMPONENT_TYPE_LABELS[detail.component_type]}
                            </span>
                            {detail.component_type === 'STATIC_TEXT' && (
                              <span className='rounded px-1.5 py-0.5 text-[10px] font-bold bg-stone-200 text-stone-600 dark:bg-stone-800 dark:text-stone-300'>
                                TEXT
                              </span>
                            )}
                          </div>
                          <div className='font-mono text-sm font-bold text-stone-900 dark:text-stone-100'>
                            {detail.component_type === 'STATIC_TEXT' ? (
                              <span className='text-orange-600 dark:text-orange-400'>
                                "{detail.static_value}"
                              </span>
                            ) : (
                              <span className='text-stone-600 dark:text-stone-300'>
                                {`{${detail.component_type}}`}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value='monitoring' className='mt-0'>
                <CounterMonitoringTab numberingId={item.id} />
              </TabsContent>

              <TabsContent value='usage' className='mt-0'>
                <UsageHistoryTab numberingId={item.id} />
              </TabsContent>
            </div>
          </Tabs>
        ) : (
          <div className='flex flex-1 flex-col items-center justify-center p-8 text-center'>
            <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-400 dark:bg-stone-900'>
              <Tag className='h-8 w-8' />
            </div>
            <h3 className='text-lg font-semibold text-stone-900 dark:text-stone-100'>
              {t('data_not_found')}
            </h3>
            <p className='mt-1 text-sm text-stone-500'>
              {t('data_not_found_description')}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
export default NumberingDetailModal;
