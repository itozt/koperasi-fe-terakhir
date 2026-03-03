'use client';

import { Plus, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { AccountBudgetTarget } from '@/hooks/general_ledger/new/account_budget/types';
import { useCreateBudgetTarget } from '@/hooks/general_ledger/new/account_budget/useCreateBudgetTarget';
import { useUpdateBudgetTarget } from '@/hooks/general_ledger/new/account_budget/useUpdateBudgetTarget';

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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

import {
  getMonthOptions,
  getYearOptions,
} from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetTargetFormModalProps {
  open: boolean;
  onClose: () => void;
  budgetTarget?: AccountBudgetTarget | null;
  onSuccess?: () => void;
}

interface BudgetItem {
  id?: number;
  account_id: number;
  amount_period: number;
}

// ============================================================================
// COMPONENT
// ============================================================================

const BudgetTargetFormModal: React.FC<BudgetTargetFormModalProps> = ({
  open,
  onClose,
  budgetTarget,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const isEdit = !!budgetTarget;

  // Form State
  const [budgetYear, setBudgetYear] = useState(new Date().getFullYear());
  const [budgetMonth, setBudgetMonth] = useState(new Date().getMonth() + 1);
  const [analystName, setAnalystName] = useState('');
  const [notes, setNotes] = useState('');
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([
    { account_id: 0, amount_period: 0 },
  ]);

  const createMutation = useCreateBudgetTarget();
  const updateMutation = useUpdateBudgetTarget();

  // Initialize form with budgetTarget data when editing
  useEffect(() => {
    if (budgetTarget && open) {
      setBudgetYear(budgetTarget.budget_year);
      setBudgetMonth(budgetTarget.budget_month);
      setAnalystName(budgetTarget.analyst_name || '');
      setNotes(budgetTarget.notes || '');

      // Map 'details' (new) to form items.
      const items =
        budgetTarget.details?.map(d => ({
          id: d.id,
          account_id: d.account_id,
          amount_period: Number(d.amount_period),
        })) || [];

      setBudgetItems(
        items.length > 0 ? items : [{ account_id: 0, amount_period: 0 }],
      );
    } else if (!open) {
      // Reset form when closed
      const now = new Date();
      setBudgetYear(now.getFullYear());
      setBudgetMonth(now.getMonth() + 1);
      setAnalystName('');
      setNotes('');
      setBudgetItems([{ account_id: 0, amount_period: 0 }]);
    }
  }, [budgetTarget, open]);

  const handleAddRow = useCallback(() => {
    setBudgetItems(prev => [...prev, { account_id: 0, amount_period: 0 }]);
  }, []);

  const handleRemoveRow = useCallback((index: number) => {
    setBudgetItems(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleItemChange = useCallback(
    (index: number, field: keyof BudgetItem, value: number) => {
      setBudgetItems(prev =>
        prev.map((item, i) =>
          i === index ? { ...item, [field]: value } : item,
        ),
      );
    },
    [],
  );

  const handleCopyPreviousMonth = useCallback(async () => {
    try {
      const fromMonth = budgetMonth === 1 ? 12 : budgetMonth - 1;
      const fromYear = budgetMonth === 1 ? budgetYear - 1 : budgetYear;

      // Manually fetch previous month data
      const { api } = await import('@/lib/api/client');
      const response = await api.generalLedger.get<{
        data: AccountBudgetTarget[];
      }>(
        `/account-budget-targets?budget_year=${fromYear}&budget_month=${fromMonth}`,
      );

      const data = response.data;

      if (data.length === 0) {
        toast.info(t('no_data_previous_month'));
        return;
      }

      const allItems: BudgetItem[] = [];
      data.forEach(budget => {
        budget.details.forEach(d => {
          allItems.push({
            account_id: d.account_id,
            amount_period: Number(d.amount_period),
          });
        });
      });

      if (allItems.length > 0) {
        setBudgetItems(allItems);
        toast.success(t('copy_success'));
      } else {
        toast.info(t('no_data_previous_month'));
      }
    } catch {
      toast.error(t('operation_failed'));
    }
  }, [budgetYear, budgetMonth, t]);

  const handleSubmit = useCallback(async () => {
    // Validation
    const validItems = budgetItems.filter(item => item.account_id > 0);
    if (validItems.length === 0) {
      toast.error(t('please_add_at_least_one_budget_item'));
      return;
    }

    try {
      // Prepare payload details. amount_period needs to be string for API.
      const formattedDetails = validItems.map(item => ({
        account_id: item.account_id,
        amount_period: item.amount_period.toString(),
      }));

      if (isEdit && budgetTarget) {
        await updateMutation.mutateAsync({
          id: budgetTarget.id,
          data: {
            analyst_name: analystName || undefined,
            notes: notes || undefined,
            details: formattedDetails,
          },
        });
        toast.success(t('budget_updated_successfully'));
      } else {
        await createMutation.mutateAsync({
          budget_year: budgetYear,
          budget_month: budgetMonth,
          scope_type: 'GENERAL',
          analyst_name: analystName || undefined,
          notes: notes || undefined,
          details: formattedDetails,
        });
        toast.success(t('budget_created_successfully'));
      }
      onSuccess?.();
      onClose();
    } catch {
      toast.error(t('operation_failed'));
    }
  }, [
    budgetItems,
    budgetYear,
    budgetMonth,
    analystName,
    notes,
    isEdit,
    budgetTarget,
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
      <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle className='text-xl text-stone-900 dark:text-stone-100'>
            {isEdit ? t('edit_budget') : t('create_budget')}
          </DialogTitle>
          <DialogDescription className='text-stone-600 dark:text-stone-400'>
            {isEdit
              ? t('edit_budget_description')
              : t('create_budget_description')}
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          {/* Period Selection */}
          <div className='grid grid-cols-2 gap-4'>
            <div>
              <Label className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                {t('year')}
              </Label>
              <Select
                value={String(budgetYear)}
                onValueChange={val => setBudgetYear(Number(val))}
                disabled={isEdit}
              >
                <SelectTrigger className='mt-1.5 h-10 border-stone-300 text-stone-900 dark:border-stone-700 dark:text-stone-100'>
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

            <div>
              <Label className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                {t('month')}
              </Label>
              <Select
                value={String(budgetMonth)}
                onValueChange={val => setBudgetMonth(Number(val))}
                disabled={isEdit}
              >
                <SelectTrigger className='mt-1.5 h-10 border-stone-300 text-stone-900 dark:border-stone-700 dark:text-stone-100'>
                  <SelectValue />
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
          </div>

          {/* Analyst Name */}
          <div>
            <Label className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
              {t('analyst_name')}
            </Label>
            <Input
              value={analystName}
              onChange={e => setAnalystName(e.target.value)}
              placeholder={t('analyst_name_placeholder')}
              className='mt-1.5 h-10 border-stone-300 text-stone-900 placeholder:text-stone-400 dark:border-stone-700 dark:text-stone-100'
            />
          </div>

          {/* Notes */}
          <div>
            <Label className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
              {t('notes')}
            </Label>
            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder={t('notes_placeholder')}
              rows={2}
              className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
            />
          </div>

          {/* Budget Items */}
          <div>
            <div className='mb-2 flex items-center justify-between'>
              <Label className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                {t('budget_items')}
              </Label>
              <div className='flex gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={handleCopyPreviousMonth}
                  className='h-9 border-stone-300 text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
                >
                  {/* Import Copy icon if needed, or use text */}
                  {t('copy_previous')}
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={handleAddRow}
                  className='h-9 border-stone-300 text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
                >
                  <Plus className='h-4 w-4 mr-2' />
                  {t('add_row')}
                </Button>
              </div>
            </div>

            <div className='border rounded-md'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-16 text-xs font-bold uppercase tracking-wider'>
                      #
                    </TableHead>
                    <TableHead className='text-xs font-bold uppercase tracking-wider'>
                      {t('account')}
                    </TableHead>
                    <TableHead className='w-52 text-xs font-bold uppercase tracking-wider'>
                      {t('budget_amount')}
                    </TableHead>
                    <TableHead className='w-24 text-center text-xs font-bold uppercase tracking-wider'>
                      {t('action')}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {budgetItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell className='py-3 text-sm font-bold text-stone-900 dark:text-stone-100'>
                        {index + 1}
                      </TableCell>
                      <TableCell className='py-3'>
                        <CoaCombobox
                          value={item.account_id || null}
                          onChange={(val: number | null) =>
                            handleItemChange(index, 'account_id', val || 0)
                          }
                          placeholder={t('select_account')}
                          excludeHeaders={true}
                          accountTypeId={['EXPENSE', 'COGS']}
                          className='h-10 max-w-96 font-medium border-stone-300 text-stone-900 dark:border-stone-700 dark:text-stone-100'
                          modal={false}
                        />
                      </TableCell>
                      <TableCell className='py-3'>
                        <CurrencyInput
                          value={item.amount_period}
                          onChange={val =>
                            handleItemChange(index, 'amount_period', val)
                          }
                          className='h-9 border-stone-300 text-stone-900 dark:border-stone-700 dark:text-stone-100'
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          onClick={() => handleRemoveRow(index)}
                          disabled={budgetItems.length === 1}
                        >
                          <Trash2 className='h-4 w-4 text-red-500' />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant='outline'
            onClick={onClose}
            className='border-stone-300 text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {isEdit ? t('update') : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default BudgetTargetFormModal;
