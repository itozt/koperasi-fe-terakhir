import { RotateCcw, Save } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useGetTransactionNumberingCounters } from '@/hooks/general_ledger/new/transaction_numbering/useGetTransactionNumberingCounters';
import { useUpdateTransactionNumberingCounter } from '@/hooks/general_ledger/new/transaction_numbering/useUpdateTransactionNumberingCounter';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

interface CounterMonitoringTabProps {
  numberingId: number;
}

export const CounterMonitoringTab: React.FC<CounterMonitoringTabProps> = ({
  numberingId,
}) => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState<number>(currentYear);

  const { data, isLoading, refetch } = useGetTransactionNumberingCounters(
    numberingId,
    { year },
  );

  const updateCounterMutation = useUpdateTransactionNumberingCounter();
  const [editingCounter, setEditingCounter] = useState<{
    year: number;
    month: number;
    value: number;
  } | null>(null);

  const handleUpdateCounter = async () => {
    if (!editingCounter) return;

    try {
      await updateCounterMutation.mutateAsync({
        id: numberingId,
        data: {
          period_year: editingCounter.year,
          period_month: editingCounter.month,
          new_position: editingCounter.value,
        },
      });
      toast.success(t('counter_updated_successfully'));
      setEditingCounter(null);
      refetch();
    } catch {
      toast.error(t('failed_to_update_counter'));
    }
  };

  if (isLoading) {
    return (
      <div className='flex flex-col gap-4'>
        <Skeleton className='h-8 w-1/3' />
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className='h-32 w-full rounded-xl' />
          ))}
        </div>
      </div>
    );
  }

  const counters = data?.counters || [];

  return (
    <div className='space-y-6'>
      {/* Header Filter */}
      <div className='flex items-center justify-between'>
        <h3 className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
          {t('counter_positions')}
        </h3>
        <div className='flex items-center gap-2'>
          <Label className='text-xs font-medium text-stone-500 !mb-0'>
            {t('filter_year')}
          </Label>
          <Select
            value={year.toString()}
            onValueChange={val => setYear(parseInt(val))}
          >
            <SelectTrigger className='h-8 w-24 text-xs text-stone-500'>
              <SelectValue placeholder={t('year')} />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 5 }).map((_, i) => {
                const y = currentYear - 2 + i;
                return (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Counters Grid */}
      {counters.length > 0 ? (
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          {counters.map(counter => (
            <div
              key={`${counter.period_year}-${counter.period_month}`}
              className='relative overflow-hidden rounded-xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-950'
            >
              <div className='flex items-start justify-between'>
                <div>
                  <p className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                    {t('period')}
                  </p>
                  <p className='text-lg font-bold text-stone-900 dark:text-stone-100'>
                    {counter.period_month}/{counter.period_year}
                  </p>
                </div>
                <div className='text-right'>
                  <p className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                    {t('last_number')}
                  </p>
                  {editingCounter &&
                  editingCounter.year === counter.period_year &&
                  editingCounter.month === counter.period_month ? (
                    <div className='mt-1 flex items-center gap-2'>
                      <Input
                        type='number'
                        value={editingCounter.value}
                        onChange={e =>
                          setEditingCounter(prev =>
                            prev
                              ? {
                                  ...prev,
                                  value: parseInt(e.target.value) || 0,
                                }
                              : null,
                          )
                        }
                        className='h-8 w-20 text-right font-mono text-sm'
                      />
                      <Button
                        size='sm'
                        onClick={handleUpdateCounter}
                        disabled={updateCounterMutation.isPending}
                        className='h-8 w-8 bg-green-600 hover:bg-green-700 p-0 text-white'
                      >
                        <Save className='h-4 w-4' />
                      </Button>
                      <Button
                        size='sm'
                        variant='ghost'
                        onClick={() => setEditingCounter(null)}
                        className='h-8 w-8 p-0 text-red-500 hover:bg-red-50 hover:text-red-600'
                      >
                        <RotateCcw className='h-4 w-4' />
                      </Button>
                    </div>
                  ) : (
                    <div className='group flex items-center justify-end gap-2'>
                      <p className='font-mono text-2xl font-bold text-orange-600 dark:text-orange-400'>
                        {counter.last_position}
                      </p>
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() =>
                          setEditingCounter({
                            year: counter.period_year,
                            month: counter.period_month,
                            value: counter.last_position,
                          })
                        }
                        className='opacity-0 group-hover:opacity-100 h-6 w-6 p-0 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300'
                        title={t('reset_counter')}
                      >
                        <RotateCcw className='h-3 w-3' />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <div className='mt-4 rounded-lg bg-stone-50 p-2 dark:bg-stone-900/50'>
                <p className='flex items-center justify-between text-xs'>
                  <span className='text-stone-500'>{t('next_number')}:</span>
                  <span className='font-mono font-semibold text-stone-700 dark:text-stone-300'>
                    {counter.next_number}
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className='flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-stone-50/50 dark:border-stone-700 dark:bg-stone-900/20'>
          <p className='text-sm text-stone-500'>{t('no_counters_found')}</p>
          <p className='text-xs text-stone-400'>{t('try_changing_filter')}</p>
        </div>
      )}
    </div>
  );
};
