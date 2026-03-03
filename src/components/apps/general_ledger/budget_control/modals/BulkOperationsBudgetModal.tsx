'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Calculator, Copy, Plus, Trash2 } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { budgetTargetKeys } from '@/hooks/general_ledger/new/account_budget/query-keys';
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

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import {
  getMonthOptions,
  getYearOptions,
} from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// TYPES
// ============================================================================

interface BudgetItem {
  id?: number;
  account_id: number;
  amount_period: number;
}

interface BudgetRowData {
  _id: string; // Internal ID for React keys
  id?: number; // Real ID for updates
  budget_year: number;
  budget_month: number;
  analyst_name: string;
  notes: string;
  budget_items: BudgetItem[];
}

interface BulkOperationsBudgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems?: AccountBudgetTarget[];
  onSuccess?: () => void;
}

// ============================================================================
// BUDGET ROW SECTION COMPONENT
// ============================================================================

interface BudgetRowSectionProps {
  data: BudgetRowData;
  onChange: (newData: BudgetRowData) => void;
  index: number;
  onRemove: (index: number) => void;
  canRemove: boolean;
  isEditMode: boolean;
}

function BudgetRowSection({
  data,
  onChange,
  index,
  onRemove,
  canRemove,
  isEditMode,
}: BudgetRowSectionProps) {
  const { t } = useTranslation();
  const yearOptions = getYearOptions(2020, 10);
  const monthOptions = getMonthOptions();

  const handleItemChange = useCallback(
    (
      itemIndex: number,
      field: 'account_id' | 'amount_period',
      value: number,
    ) => {
      const newItems = [...data.budget_items];
      newItems[itemIndex] = { ...newItems[itemIndex], [field]: value };
      onChange({ ...data, budget_items: newItems });
    },
    [data, onChange],
  );

  const handleAddItem = useCallback(() => {
    onChange({
      ...data,
      budget_items: [...data.budget_items, { account_id: 0, amount_period: 0 }],
    });
  }, [data, onChange]);

  const handleRemoveItem = useCallback(
    (itemIndex: number) => {
      if (data.budget_items.length <= 1) {
        toast.error(t('minimum_one_item_required'));
        return;
      }
      const newItems = data.budget_items.filter((_, i) => i !== itemIndex);
      onChange({ ...data, budget_items: newItems });
    },
    [data, onChange, t],
  );

  const totalBudget = useMemo(() => {
    return data.budget_items.reduce(
      (sum, item) => sum + (item.amount_period || 0),
      0,
    );
  }, [data.budget_items]);

  return (
    <div className='rounded-lg border-2 border-stone-200 bg-white p-6 dark:border-stone-700 dark:bg-stone-900'>
      {/* Header */}
      <div className='mb-4 flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30'>
            <Calculator className='h-5 w-5 text-orange-600 dark:text-orange-400' />
          </div>
          <div>
            <h3 className='text-lg font-bold text-stone-900 dark:text-stone-100'>
              {t('budget')} #{index + 1}
            </h3>
            <p className='text-xs font-medium text-stone-500 dark:text-stone-400'>
              {t('total')}:{' '}
              <span className='font-mono font-bold text-orange-600 dark:text-orange-400'>
                {formatNumberDisplay(totalBudget)}
              </span>
            </p>
          </div>
        </div>
        {canRemove && (
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onRemove(index)}
            className='text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20'
          >
            <Trash2 className='mr-2 h-4 w-4' />
            {t('remove')}
          </Button>
        )}
      </div>

      {/* Period Selection */}
      <div className='mb-4 grid grid-cols-2 gap-4'>
        <div>
          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
            {t('year')}
          </Label>
          <Select
            value={String(data.budget_year)}
            onValueChange={val =>
              onChange({ ...data, budget_year: Number(val) })
            }
            disabled={isEditMode}
          >
            <SelectTrigger className='mt-1.5 h-10'>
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
          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
            {t('month')}
          </Label>
          <Select
            value={String(data.budget_month)}
            onValueChange={val =>
              onChange({ ...data, budget_month: Number(val) })
            }
            disabled={isEditMode}
          >
            <SelectTrigger className='mt-1.5 h-10'>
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
      <div className='mb-4'>
        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
          {t('analyst_name')}
        </Label>
        <Input
          value={data.analyst_name}
          onChange={e => onChange({ ...data, analyst_name: e.target.value })}
          placeholder={t('analyst_name_placeholder')}
          className='mt-1.5 h-10'
        />
      </div>

      {/* Notes */}
      <div className='mb-4'>
        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
          {t('notes')}
        </Label>
        <Textarea
          value={data.notes}
          onChange={e => onChange({ ...data, notes: e.target.value })}
          placeholder={t('notes_placeholder')}
          rows={2}
          className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
        />
      </div>

      {/* Budget Items Table */}
      <div className='mb-3'>
        <div className='mb-2 flex items-center justify-between'>
          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
            {t('budget_items')}
          </Label>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={handleAddItem}
            className='h-9 border-stone-300 text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
          >
            <Plus className='mr-1.5 h-3.5 w-3.5' />
            {t('add_item')}
          </Button>
        </div>

        <div className='rounded-md border'>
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
              {data.budget_items.map((item, itemIndex) => (
                <TableRow key={itemIndex}>
                  <TableCell className='py-3 font-mono text-sm font-bold text-stone-700 dark:text-stone-300'>
                    {itemIndex + 1}
                  </TableCell>
                  <TableCell className='py-3'>
                    <CoaCombobox
                      value={item.account_id || null}
                      onChange={val =>
                        handleItemChange(itemIndex, 'account_id', val || 0)
                      }
                      placeholder={t('select_account')}
                      excludeHeaders={true}
                      accountTypeId={['EXPENSE', 'COST_OF_GOODS_SOLD']}
                      className='h-10 font-medium'
                      modal={false}
                    />
                  </TableCell>
                  <TableCell className='py-3'>
                    <CurrencyInput
                      value={item.amount_period}
                      onChange={val =>
                        handleItemChange(itemIndex, 'amount_period', val)
                      }
                      className='h-9 border-stone-300 text-stone-900 dark:border-stone-700 dark:text-stone-100'
                    />
                  </TableCell>
                  <TableCell className='py-3 text-center'>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => handleRemoveItem(itemIndex)}
                      disabled={data.budget_items.length <= 1}
                      className='h-8 w-8 p-0 text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20'
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function BulkOperationsBudgetModal({
  open,
  onOpenChange,
  mode,
  selectedItems = [],
  onSuccess,
}: BulkOperationsBudgetModalProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Mutations
  const { mutateAsync: createBudgetTarget, isPending: isCreating } =
    useCreateBudgetTarget();
  const { mutateAsync: updateBudgetTarget, isPending: isUpdating } =
    useUpdateBudgetTarget();

  const isPending = isCreating || isUpdating;

  // Form State
  const [rows, setRows] = useState<BudgetRowData[]>([]);

  // Copy Mutation (Fetch & Populate)
  const copyMutation = useMutation({
    mutationFn: async () => {
      // 1. Determine target previous month (based on current date)
      const date = new Date();
      date.setMonth(date.getMonth() - 1);
      const targetYear = date.getFullYear();
      const targetMonth = date.getMonth() + 1;

      // 2. Fetch data manually using client
      const response = await queryClient.fetchQuery({
        queryKey: budgetTargetKeys.list({
          budget_year: targetYear,
          budget_month: targetMonth,
        }),
        queryFn: async () => {
          return (await import('@/lib/api/client')).api.generalLedger.get<{
            data: AccountBudgetTarget[];
            total: number;
          }>(
            `/account-budget-targets?budget_year=${targetYear}&budget_month=${targetMonth}`,
          );
        },
      });

      return { data: response.data, year: targetYear, month: targetMonth };
    },
    onSuccess: ({ data }) => {
      if (data.length === 0) {
        toast.info(t('no_data_available'));
        return;
      }

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;

      const newRows = data.map(item => ({
        _id: crypto.randomUUID(),
        budget_year: currentYear,
        budget_month: currentMonth,
        analyst_name: item.analyst_name || '',
        notes: `Copy of ${item.notes || ''}`,
        budget_items:
          item.details?.map(d => ({
            id: undefined, // Clear ID for new creation
            account_id: d.account_id,
            amount_period: Number(d.amount_period),
          })) || [],
      }));

      // Replace or Append?
      setRows(prev => {
        const isInitial =
          prev.length === 1 &&
          prev[0].budget_items.length === 1 &&
          prev[0].budget_items[0].account_id === 0;

        if (isInitial) return newRows;
        return [...prev, ...newRows];
      });

      toast.success(t('budget_copied_successfully'));
    },
    onError: () => {
      toast.error(t('failed_to_copy_budget'));
    },
  });

  const handleCopyPreviousMonth = () => {
    copyMutation.mutate();
  };

  // Initialize Data
  useEffect(() => {
    if (open) {
      if (mode === 'update' && selectedItems.length > 0) {
        // Map selected items to form state
        const initialRows = selectedItems.map(item => ({
          _id: crypto.randomUUID(),
          id: item.id,
          budget_year: item.budget_year,
          budget_month: item.budget_month,
          analyst_name: item.analyst_name || '',
          notes: item.notes || '',
          budget_items: item.details?.map(d => ({
            id: d.id,
            account_id: d.account_id,
            amount_period: Number(d.amount_period),
          })) || [{ account_id: 0, amount_period: 0 }],
        }));
        setRows(initialRows);
      } else {
        // Create Mode - Start with 1 empty row
        const now = new Date();
        setRows([
          {
            _id: crypto.randomUUID(),
            budget_year: now.getFullYear(),
            budget_month: now.getMonth() + 1,
            analyst_name: '',
            notes: '',
            budget_items: [{ account_id: 0, amount_period: 0 }],
          },
        ]);
      }
    }
  }, [open, mode, selectedItems]);

  // Row Handlers
  const handleUpdateRow = useCallback((id: string, newData: BudgetRowData) => {
    setRows(prev =>
      prev.map(row =>
        row._id === id ? { ...newData, _id: id, id: row.id } : row,
      ),
    );
  }, []);

  const handleAddRow = useCallback(() => {
    const now = new Date();
    setRows(prev => [
      ...prev,
      {
        _id: crypto.randomUUID(),
        budget_year: now.getFullYear(),
        budget_month: now.getMonth() + 1,
        analyst_name: '',
        notes: '',
        budget_items: [{ account_id: 0, amount_period: 0 }],
      },
    ]);
  }, []);

  const handleRemoveRow = useCallback(
    (index: number) => {
      setRows(prev => {
        if (prev.length <= 1) {
          toast.error(t('minimum_one_row_required'));
          return prev;
        }
        return prev.filter((_, i) => i !== index);
      });
    },
    [t],
  );

  // Validation
  const validate = useCallback(() => {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      if (!row.budget_year || !row.budget_month) {
        toast.error(t('period_required_row', { index: i + 1 }));
        return false;
      }

      if (row.budget_items.length === 0) {
        toast.error(t('minimum_one_item_required_row', { index: i + 1 }));
        return false;
      }

      if (row.budget_items.some(item => !item.account_id)) {
        toast.error(t('missing_account_row', { index: i + 1 }));
        return false;
      }

      if (row.budget_items.some(item => item.amount_period <= 0)) {
        toast.error(t('invalid_amount_row', { index: i + 1 }));
        return false;
      }
    }
    return true;
  }, [rows, t]);

  // Submit
  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      if (mode === 'create') {
        // Loop create
        for (const row of rows) {
          const payload = {
            budget_year: row.budget_year,
            budget_month: row.budget_month,
            scope_type: 'GENERAL' as const, // Force Literal Type
            analyst_name: row.analyst_name || undefined,
            notes: row.notes || undefined,
            details: row.budget_items.map(item => ({
              account_id: item.account_id,
              amount_period: item.amount_period.toString(),
            })),
          };
          await createBudgetTarget(payload);
        }
        toast.success(t('bulk_create_success', { count: rows.length }));
      } else {
        // Loop update
        for (const row of rows) {
          if (!row.id) continue;
          const payload = {
            id: row.id,
            budget_year: row.budget_year,
            budget_month: row.budget_month,
            analyst_name: row.analyst_name || undefined,
            notes: row.notes || undefined,
            details: row.budget_items.map(item => ({
              id: item.id,
              account_id: item.account_id,
              amount_period: item.amount_period.toString(),
            })),
          };
          await updateBudgetTarget({
            id: row.id,
            data: payload,
          });
        }
        toast.success(t('bulk_update_success', { count: rows.length }));
      }
      onSuccess?.();
      onOpenChange(false);
    } catch {
      toast.error(t('bulk_operation_failed'));
    }
  };

  // Grand Totals
  const grandTotal = useMemo(() => {
    return rows.reduce((acc, row) => {
      const rowTotal = row.budget_items.reduce(
        (sum, item) => sum + (item.amount_period || 0),
        0,
      );
      return acc + rowTotal;
    }, 0);
  }, [rows]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] max-w-6xl flex-col overflow-hidden p-6'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30'>
              <Copy className='h-5 w-5 text-orange-600 dark:text-orange-400' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-gray-900 dark:text-gray-50'>
                {mode === 'create'
                  ? t('bulk_create_budgets')
                  : t('bulk_update_budgets')}
              </DialogTitle>
              <DialogDescription className='mt-1'>
                {mode === 'create'
                  ? t('bulk_create_budget_desc')
                  : t('bulk_update_budget_desc')}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='mt-4 flex-1 space-y-4 overflow-y-auto px-1'>
          {/* Summary Stats */}
          <div className='rounded-lg border-2 border-orange-100 bg-orange-50 p-4 dark:border-orange-900/20 dark:bg-orange-900/10'>
            <p className='mb-1 text-sm font-semibold text-orange-600 dark:text-orange-400'>
              {t('total_budget_all_rows')}
            </p>
            <p className='font-mono text-2xl font-bold text-orange-700 dark:text-orange-300'>
              {formatNumberDisplay(grandTotal)}
            </p>
            <p className='mt-1 text-xs font-medium text-orange-600/70 dark:text-orange-400/70'>
              {rows.length} {t('budget_rows')}
            </p>
          </div>

          {/* Rows */}
          <div className='space-y-6'>
            {rows.map((row, index) => (
              <BudgetRowSection
                key={row._id}
                data={row}
                onChange={newData => handleUpdateRow(row._id, newData)}
                index={index}
                onRemove={handleRemoveRow}
                canRemove={rows.length > 1}
                isEditMode={mode === 'update'}
              />
            ))}
          </div>

          {/* Add Row Button */}
          {mode === 'create' && (
            <div className='flex gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={handleCopyPreviousMonth}
                disabled={copyMutation.isPending}
                className='h-12 flex-1 border-dashed border-stone-300 text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
              >
                <Copy className='mr-2 h-4 w-4' />
                {copyMutation.isPending
                  ? t('copying')
                  : t('copy_from_previous_month')}
              </Button>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={handleAddRow}
                className='h-12 flex-1 border-dashed border-stone-300 text-stone-700 hover:bg-stone-50 hover:text-stone-900 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800 dark:hover:text-stone-100'
              >
                <Plus className='mr-2 h-4 w-4' />
                {t('add_another_budget')}
              </Button>
            </div>
          )}
        </div>

        <DialogFooter className='gap-3 border-t border-stone-200 pt-4 dark:border-stone-800'>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className='h-11 border-2 px-6 font-semibold'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className='h-11 bg-orange-600 px-6 font-semibold shadow-md hover:bg-orange-700 hover:shadow-lg'
          >
            {isPending
              ? t('saving')
              : mode === 'create'
                ? t('create_all_budgets', { count: rows.length })
                : t('update_all_budgets', { count: rows.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
