'use client';

import { ArrowLeftRight } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { AccountBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/types';
import { useCreateBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/useCreateBudgetTransfer';
import { useUpdateBudgetTransfer } from '@/hooks/general_ledger/new/account_budget/useUpdateBudgetTransfer';

import { CoaCombobox } from '@/components/apps/general_ledger/coa/CoaCombobox';
import { Button } from '@/components/ui/button';
import { CurrencyInput } from '@/components/ui/currency-input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import {
  getMonthOptions,
  getYearOptions,
} from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetTransferFormModalProps {
  open: boolean;
  onClose: () => void;
  budgetTransfer?: AccountBudgetTransfer | null;
  onSuccess?: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

const BudgetTransferFormModal: React.FC<BudgetTransferFormModalProps> = ({
  open,
  onClose,
  budgetTransfer,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const isEdit = !!budgetTransfer;

  // Form State
  const [transferYear, setTransferYear] = useState(new Date().getFullYear());
  const [fromMonth, setFromMonth] = useState(new Date().getMonth() + 1);
  const [fromAccountId, setFromAccountId] = useState<number>(0);
  const [toMonth, setToMonth] = useState(new Date().getMonth() + 1);
  const [toAccountId, setToAccountId] = useState<number>(0);
  const [transferAmount, setTransferAmount] = useState(0);
  const [description, setDescription] = useState('');

  const createMutation = useCreateBudgetTransfer();
  const updateMutation = useUpdateBudgetTransfer();

  // Initialize form with budgetTransfer data when editing
  useEffect(() => {
    if (budgetTransfer && open) {
      setTransferYear(budgetTransfer.transfer_year);
      setFromMonth(budgetTransfer.from_month);
      setFromAccountId(budgetTransfer.from_account_id);
      setToMonth(budgetTransfer.to_month);
      setToAccountId(budgetTransfer.to_account_id);
      setTransferAmount(Number(budgetTransfer.transfer_amount)); // API returns string
      setDescription(budgetTransfer.description || '');
    } else if (!open) {
      // Reset form when closed
      const now = new Date();
      setTransferYear(now.getFullYear());
      setFromMonth(now.getMonth() + 1);
      setFromAccountId(0);
      setToMonth(now.getMonth() + 1);
      setToAccountId(0);
      setTransferAmount(0);
      setDescription('');
    }
  }, [budgetTransfer, open]);

  const handleSubmit = useCallback(async () => {
    // Validation
    if (fromAccountId === 0 || toAccountId === 0) {
      toast.error(t('please_select_accounts'));
      return;
    }

    if (transferAmount <= 0) {
      toast.error(t('transfer_amount_must_be_positive'));
      return;
    }

    if (fromAccountId === toAccountId && fromMonth === toMonth) {
      toast.error(t('cannot_transfer_to_same_account_same_month'));
      return;
    }

    try {
      if (isEdit && budgetTransfer) {
        await updateMutation.mutateAsync({
          id: budgetTransfer.id,
          data: {
            // Note: Year usually can't be changed in some systems, but if API supports it:
            transfer_year: transferYear,
            from_month: fromMonth,
            from_account_id: fromAccountId,
            to_month: toMonth,
            to_account_id: toAccountId,
            transfer_amount: String(transferAmount),
            description: description || undefined,
          },
        });
        toast.success(t('transfer_updated_successfully'));
      } else {
        await createMutation.mutateAsync({
          trans_date: new Date().toISOString(),
          transfer_year: transferYear,
          from_month: fromMonth,
          to_month: toMonth,
          from_account_id: fromAccountId,
          to_account_id: toAccountId,
          transfer_amount: String(transferAmount),
          description: description || undefined,
        });
        toast.success(t('transfer_created_successfully'));
      }
      onSuccess?.();
      onClose();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : t('operation_failed');
      toast.error(errorMessage);
    }
  }, [
    fromAccountId,
    toAccountId,
    transferAmount,
    fromMonth,
    toMonth,
    transferYear,
    description,
    isEdit,
    budgetTransfer,
    createMutation,
    updateMutation,
    onClose,
    onSuccess,
    t,
  ]);

  const yearOptions = getYearOptions(2020, 10);
  const monthOptions = getMonthOptions();

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-orange-100 to-orange-200 dark:from-orange-900/30 dark:to-orange-800/30'>
              <ArrowLeftRight className='h-6 w-6 text-orange-600 dark:text-orange-400' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
                {isEdit ? t('edit_transfer') : t('create_transfer')}
              </DialogTitle>
              <DialogDescription className='mt-0.5 text-sm text-stone-600 dark:text-stone-400'>
                {isEdit
                  ? t('edit_budget_transfer_description')
                  : t('create_budget_transfer_description')}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='space-y-6 py-6'>
          {/* Year Selection */}
          <div className='space-y-2'>
            <Label className='text-sm font-bold text-stone-700 dark:text-stone-300'>
              {t('year')}
              {isEdit && (
                <span className='ml-2 text-xs font-normal italic text-stone-500'>
                  ({t('cannot_be_changed')})
                </span>
              )}
            </Label>
            <Select
              value={String(transferYear)}
              onValueChange={val => setTransferYear(Number(val))}
              disabled={isEdit}
            >
              <SelectTrigger className='h-10 font-semibold'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map(opt => (
                  <SelectItem key={opt.value} value={String(opt.value)}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* From Budget */}
          <div className='space-y-3 rounded-xl border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50 p-5 shadow-sm dark:border-blue-800 dark:from-blue-950/30 dark:to-blue-900/20'>
            <div className='flex items-center gap-2'>
              <div className='h-1 w-1 rounded-full bg-blue-600 dark:bg-blue-400' />
              <h4 className='text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400'>
                {t('from_budget')}
              </h4>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <Label className='text-sm font-bold text-stone-900 dark:text-stone-100'>
                  {t('month')}
                </Label>
                <Select
                  value={String(fromMonth)}
                  onValueChange={val => setFromMonth(Number(val))}
                >
                  <SelectTrigger className='h-10 border-blue-300 bg-white font-medium shadow-sm dark:border-blue-700 dark:bg-stone-900'>
                    <SelectValue placeholder={t('select_month')} />
                  </SelectTrigger>
                  <SelectContent>
                    {monthOptions.map(opt => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label className='text-sm font-bold text-stone-900 dark:text-stone-100'>
                  {t('account')}
                </Label>
                <CoaCombobox
                  value={fromAccountId || null}
                  onChange={(val: number | null) => setFromAccountId(val || 0)}
                  placeholder={t('select_account')}
                  excludeHeaders={true}
                  accountTypeId={['EXPENSE', 'COGS']}
                  className='h-10 border-blue-300 bg-white font-medium shadow-sm dark:border-blue-700 dark:bg-stone-900 !mt-1'
                  modal={false}
                />
              </div>
            </div>
          </div>

          {/* To Budget */}
          <div className='space-y-3 rounded-xl border-2 border-green-200 bg-gradient-to-br from-green-50 to-green-100/50 p-5 shadow-sm dark:border-green-800 dark:from-green-950/30 dark:to-green-900/20'>
            <div className='flex items-center gap-2'>
              <div className='h-1 w-1 rounded-full bg-green-600 dark:bg-green-400' />
              <h4 className='text-xs font-bold uppercase tracking-widest text-green-700 dark:text-green-400'>
                {t('to_budget')}
              </h4>
            </div>
            <div className='grid grid-cols-2 gap-4'>
              <div className='space-y-2'>
                <Label className='text-sm font-bold text-stone-900 dark:text-stone-100'>
                  {t('month')}
                </Label>
                <Select
                  value={String(toMonth)}
                  onValueChange={val => setToMonth(Number(val))}
                >
                  <SelectTrigger className='h-10 border-green-300 bg-white font-medium shadow-sm dark:border-green-700 dark:bg-stone-900'>
                    <SelectValue placeholder={t('select_month')} />
                  </SelectTrigger>
                  <SelectContent>
                    {monthOptions.map(opt => (
                      <SelectItem key={opt.value} value={String(opt.value)}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label className='text-sm font-bold text-stone-900 dark:text-stone-100'>
                  {t('account')}
                </Label>
                <CoaCombobox
                  value={toAccountId || null}
                  onChange={(val: number | null) => setToAccountId(val || 0)}
                  placeholder={t('select_account')}
                  excludeHeaders={true}
                  accountTypeId={['EXPENSE', 'COGS']}
                  className='h-10 border-green-300 bg-white font-medium shadow-sm dark:border-green-700 dark:bg-stone-900 !mt-1'
                  modal={false}
                />
              </div>
            </div>
          </div>

          {/* Transfer Amount */}
          <div className='space-y-2'>
            <Label className='text-sm font-bold text-orange-700 dark:text-orange-400'>
              {t('transfer_amount')}
              <span className='ml-1 text-red-500'>*</span>
            </Label>
            <CurrencyInput
              value={transferAmount}
              onChange={val => setTransferAmount(val)}
              placeholder={t('enter_transfer_amount')}
              className='h-12 border-2 border-orange-200 bg-orange-50/30 text-base font-semibold text-orange-900 shadow-sm focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-orange-800 dark:bg-orange-950/20 dark:text-orange-100'
            />
          </div>

          {/* Description */}
          <div className='space-y-2'>
            <Label className='text-sm font-bold text-stone-900 dark:text-stone-100'>
              {t('description')}
              <span className='ml-2 text-xs font-normal text-stone-500'>
                ({t('optional')})
              </span>
            </Label>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder={t('description_placeholder')}
              rows={4}
              className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
            />
          </div>
        </div>

        <DialogFooter className='gap-2 sm:gap-0'>
          <Button
            variant='outline'
            onClick={onClose}
            disabled={createMutation.isPending || updateMutation.isPending}
            className='border-2 border-stone-300 font-bold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-800'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createMutation.isPending || updateMutation.isPending}
            className='border-2 border-orange-700 bg-gradient-to-r from-orange-600 to-orange-700 font-bold shadow-md hover:from-orange-700 hover:to-orange-800'
          >
            {createMutation.isPending || updateMutation.isPending
              ? t('saving')
              : isEdit
                ? t('update')
                : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BudgetTransferFormModal;
