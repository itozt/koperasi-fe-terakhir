'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCheckBudget } from '@/hooks/general_ledger/budget_control/useCheckBudget';

import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { PeriodEndCombobox as AccountingPeriodCombobox } from '@/components/apps/general_ledger/end_of_month/PeriodEndCombobox';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';

import type { BudgetCheckResult } from '@/helpers/utils/general_ledger/budget_control';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetCheckModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const BudgetCheckModal: React.FC<BudgetCheckModalProps> = ({
  open,
  onOpenChange,
}) => {
  const { t } = useTranslation();
  const [accountingPeriodId, setAccountingPeriodId] = useState<number | null>(
    null,
  );
  const [coaId, setCoaId] = useState<number | null>(null);
  const [amount, setAmount] = useState<string>('');
  const [result, setResult] = useState<BudgetCheckResult | null>(null);

  const { mutate: checkBudget, isPending } = useCheckBudget();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!accountingPeriodId || !coaId || !amount) {
      toast.error(t('fill_required_fields'));
      return;
    }

    checkBudget(
      {
        accounting_period_id: accountingPeriodId,
        coa_id: coaId,
        amount,
      },
      {
        onSuccess: response => {
          if (response.status) {
            setResult(response.data);
            toast.success(response.message || t('budget_check_passed'));
          } else {
            setResult(response.data);
            toast.warning(response.message || t('budget_check_failed'));
          }
        },
        onError: () => {
          toast.error(t('failed_to_check_budget'));
        },
      },
    );
  };

  const handleClose = () => {
    setAccountingPeriodId(null);
    setCoaId(null);
    setAmount('');
    setResult(null);
    onOpenChange(false);
  };

  const getAlertColor = (alertType?: string) => {
    switch (alertType) {
      case 'error':
        return 'border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/20';
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 dark:border-yellow-900/50 dark:bg-yellow-950/20';
      default:
        return 'border-green-200 bg-green-50 dark:border-green-900/50 dark:bg-green-950/20';
    }
  };

  const getAlertTextColor = (alertType?: string) => {
    switch (alertType) {
      case 'error':
        return 'text-red-800 dark:text-red-300';
      case 'warning':
        return 'text-yellow-800 dark:text-yellow-300';
      default:
        return 'text-green-800 dark:text-green-300';
    }
  };

  const getProgressColor = (alertType?: string) => {
    switch (alertType) {
      case 'error':
        return 'bg-red-600';
      case 'warning':
        return 'bg-yellow-600';
      default:
        return 'bg-green-600';
    }
  };

  const formatCurrency = (value: string) => {
    return parseFloat(value || '0').toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-950'>
        <DialogHeader>
          <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
            {t('check_budget')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {t('budget_check_description')}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div className='grid grid-cols-1 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='accounting_period_id'>
                {t('accounting_period')} *
              </Label>
              <AccountingPeriodCombobox
                value={accountingPeriodId}
                onChange={setAccountingPeriodId}
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='coa_id'>{t('chart_of_account')} *</Label>
              <CoaDropdown value={coaId} onChange={setCoaId} />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='amount'>{t('proposed_amount')} *</Label>
              <Input
                id='amount'
                type='text'
                value={amount}
                onChange={e => setAmount(e.target.value)}
                placeholder='0.00'
              />
            </div>
          </div>

          <Button type='submit' disabled={isPending} className='w-full'>
            {isPending ? t('checking') : t('check_budget')}
          </Button>
        </form>

        {result && (
          <div className='mt-6 space-y-4'>
            <div className='h-px bg-stone-200 dark:bg-stone-800' />

            {/* Alert Message */}
            {result.message && (
              <div
                className={`rounded-lg border-2 p-4 ${getAlertColor(result.alert_type)}`}
              >
                <p
                  className={`text-sm font-semibold ${getAlertTextColor(result.alert_type)}`}
                >
                  {result.message}
                </p>
              </div>
            )}

            {/* Budget Details */}
            <div className='space-y-3'>
              <div className='flex justify-between items-center'>
                <span className='text-sm text-stone-600 dark:text-stone-400'>
                  {t('budget_amount')}:
                </span>
                <span className='font-mono font-semibold text-stone-900 dark:text-stone-100'>
                  {formatCurrency(result.budget_amount)}
                </span>
              </div>

              <div className='flex justify-between items-center'>
                <span className='text-sm text-stone-600 dark:text-stone-400'>
                  {t('current_usage')}:
                </span>
                <span className='font-mono font-semibold text-stone-900 dark:text-stone-100'>
                  {formatCurrency(result.actual_amount)}
                </span>
              </div>

              <div className='flex justify-between items-center'>
                <span className='text-sm text-stone-600 dark:text-stone-400'>
                  {t('proposed_amount')}:
                </span>
                <span className='font-mono font-semibold text-blue-600 dark:text-blue-400'>
                  {formatCurrency(result.proposed_amount)}
                </span>
              </div>

              <div className='h-px bg-stone-200 dark:bg-stone-800' />

              <div className='flex justify-between items-center'>
                <span className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                  {t('total_after_transaction')}:
                </span>
                <span className='font-mono font-bold text-stone-900 dark:text-stone-100'>
                  {formatCurrency(result.total_after)}
                </span>
              </div>

              <div className='flex justify-between items-center'>
                <span className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                  {t('remaining_budget')}:
                </span>
                <span
                  className={`font-mono font-bold ${
                    result.is_exceeded
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-green-600 dark:text-green-400'
                  }`}
                >
                  {formatCurrency(result.remaining_budget)}
                </span>
              </div>

              {/* Usage Percentage */}
              <div className='space-y-2'>
                <div className='flex justify-between items-center'>
                  <span className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('usage_percentage')}:
                  </span>
                  <span
                    className={`font-mono font-bold ${getAlertTextColor(result.alert_type)}`}
                  >
                    {result.usage_percent}%
                  </span>
                </div>
                <Progress
                  value={parseFloat(result.usage_percent)}
                  className='h-3'
                  indicatorClassName={getProgressColor(result.alert_type)}
                />
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default BudgetCheckModal;
