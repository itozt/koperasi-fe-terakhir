'use client';

import { Plus, Trash } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import {
  useBulkCreateClosingBalance,
  useBulkUpdateClosingBalance,
} from '@/hooks/general_ledger/new/period_end';
import type {
  BulkCreateClosingBalancePayload,
  ClosingBalance,
} from '@/hooks/general_ledger/new/period_end/types';

import { PeriodEndCombobox as AccountingPeriodCombobox } from '@/components/apps/general_ledger/end_of_month/PeriodEndCombobox';
import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

// ============================================================================
// TYPES
// ============================================================================

interface BulkOperationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems: ClosingBalance[];
  onSuccess?: () => void;
}

interface FormRow {
  coa_id: number;
  balance_start: string;
  in: string;
  out: string;
  balance_end: string;
}

const DEFAULT_ROW: FormRow = {
  coa_id: 0,
  balance_start: '0',
  in: '0',
  out: '0',
  balance_end: '0',
};

// ============================================================================
// HOOKS
// ============================================================================

function useBulkCreateForm(open: boolean, mode: string) {
  const [rows, setRows] = useState<FormRow[]>([{ ...DEFAULT_ROW }]);

  useEffect(() => {
    if (open && mode === 'create') {
      setRows([{ ...DEFAULT_ROW }]);
    }
  }, [open, mode]);

  const addRow = useCallback(() => {
    setRows(prev => [...prev, { ...DEFAULT_ROW }]);
  }, []);

  const removeRow = useCallback((index: number) => {
    setRows(prev =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
    );
  }, []);

  const updateRow = useCallback(
    (index: number, field: keyof FormRow, value: string) => {
      setRows(prev => {
        const newRows = [...prev];
        newRows[index] = { ...newRows[index], [field]: value };
        return newRows;
      });
    },
    [],
  );

  const isValid = useMemo(
    () => rows.every(row => row.coa_id && row.balance_end),
    [rows],
  );

  return { rows, addRow, removeRow, updateRow, isValid };
}

function useBulkUpdateForm(
  open: boolean,
  mode: string,
  selectedItems: ClosingBalance[],
) {
  const [rows, setRows] = useState<ClosingBalance[]>([]);

  useEffect(() => {
    if (open && mode === 'update') {
      setRows(selectedItems.map(item => ({ ...item })));
    }
  }, [open, mode, selectedItems]);

  const updateRow = useCallback(
    (
      index: number,
      field: keyof ClosingBalance,
      value: string | number | boolean | null,
    ) => {
      setRows(prev => {
        const newRows = [...prev];
        newRows[index] = { ...newRows[index], [field]: value };
        return newRows;
      });
    },
    [],
  );

  const isValid = useMemo(
    () =>
      rows.every(
        row => row.accounting_period_id && row.coa_id && row.balance_end,
      ),
    [rows],
  );

  return { rows, updateRow, isValid };
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

const SpreadsheetHeader = ({ mode }: { mode: 'create' | 'update' }) => {
  const { t } = useTranslation();
  return (
    <div className='mb-2 grid grid-cols-12 gap-3 text-xs font-semibold uppercase tracking-wider text-stone-500 delay-100 animate-in fade-in slide-in-from-top-2'>
      {mode === 'update' && (
        <div className='col-span-3'>{t('accounting_period')}</div>
      )}
      <div className={mode === 'create' ? 'col-span-4' : 'col-span-2'}>
        {t('chart_of_account')}
      </div>
      <div className={mode === 'create' ? 'col-span-2' : 'col-span-2'}>
        {t('balance_start')}
      </div>
      <div className='col-span-1'>{t('in')}</div>
      <div className='col-span-1'>{t('out')}</div>
      <div className='col-span-2'>{t('balance_end')}</div>
      {mode === 'create' && (
        <div className='col-span-2 text-center'>{t('action')}</div>
      )}
    </div>
  );
};

interface CreateFormRowProps {
  row: FormRow;
  index: number;
  canRemove: boolean;
  onUpdate: (index: number, field: keyof FormRow, value: string) => void;
  onRemove: (index: number) => void;
}

function CreateFormRow({
  row,
  index,
  canRemove,
  onUpdate,
  onRemove,
}: CreateFormRowProps) {
  const { t } = useTranslation();
  return (
    <div className='group relative flex flex-col gap-3 rounded-lg border border-stone-200 bg-stone-50/50 !p-2 transition-all hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900/40 dark:hover:bg-stone-900/60 md:flex-row md:items-center md:gap-3 md:border-none md:bg-transparent md:p-0 md:hover:bg-stone-50 md:dark:hover:bg-stone-900/20'>
      <div className='grid flex-1 gap-3 md:grid-cols-12'>
        <div className='space-y-1 md:col-span-4'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('chart_of_account')}
          </span>
          <CoaDropdown
            value={row.coa_id || null}
            onChange={val => onUpdate(index, 'coa_id', String(val || 0))}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('balance_start')}
          </span>
          <Input
            type='text'
            value={row.balance_start}
            onChange={e => onUpdate(index, 'balance_start', e.target.value)}
            placeholder='0.00'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-1'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('in')}
          </span>
          <Input
            type='text'
            value={row.in}
            onChange={e => onUpdate(index, 'in', e.target.value)}
            placeholder='0.00'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-1'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('out')}
          </span>
          <Input
            type='text'
            value={row.out}
            onChange={e => onUpdate(index, 'out', e.target.value)}
            placeholder='0.00'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('balance_end')}
          </span>
          <Input
            type='text'
            value={row.balance_end}
            onChange={e => onUpdate(index, 'balance_end', e.target.value)}
            placeholder='0.00'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
      </div>
      <div className='flex justify-end pt-2 md:pt-0 md:pr-4 md:col-span-2'>
        <Button
          variant='ghost'
          size='icon'
          onClick={() => onRemove(index)}
          disabled={!canRemove}
          className='h-9 !mt-0 w-9 text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-900/20'
        >
          <Trash className='h-4 w-4' />
        </Button>
      </div>
    </div>
  );
}

interface UpdateFormRowProps {
  row: ClosingBalance;
  index: number;
  onUpdate: (
    index: number,
    field: keyof ClosingBalance,
    value: string | number | boolean | null,
  ) => void;
}

function UpdateFormRow({ row, index, onUpdate }: UpdateFormRowProps) {
  const { t } = useTranslation();

  return (
    <div className='group relative flex flex-col gap-3 rounded-lg border border-stone-200 bg-stone-50/50 !p-2 transition-all hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900/40 dark:hover:bg-stone-900/60 md:flex-row md:items-center md:gap-3 md:border-none md:bg-transparent md:p-0 md:hover:bg-stone-50 md:dark:hover:bg-stone-900/20'>
      <div className='grid flex-1 gap-3 md:grid-cols-12'>
        <div className='space-y-1 md:col-span-3'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('accounting_period')}
          </span>
          <div className='h-9 flex items-center px-3 border border-stone-200 rounded-md bg-stone-50 text-sm text-stone-600 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400'>
            {row.accounting_period_name || '--'}
          </div>
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('chart_of_account')}
          </span>
          <div className='h-9 flex items-center px-3 border border-stone-200 rounded-md bg-stone-50 text-sm text-stone-600 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400'>
            {row.coa_number || '--'}
          </div>
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('balance_start')}
          </span>
          <div className='h-9 flex items-center px-3 border border-stone-200 rounded-md bg-stone-50 text-sm font-mono text-stone-600 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400'>
            {row.balance_start}
          </div>
        </div>
        <div className='space-y-1 md:col-span-1'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('in')}
          </span>
          <div className='h-9 flex items-center px-3 border border-stone-200 rounded-md bg-stone-50 text-sm font-mono text-stone-600 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400'>
            {row.in}
          </div>
        </div>
        <div className='space-y-1 md:col-span-1'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('out')}
          </span>
          <div className='h-9 flex items-center px-3 border border-stone-200 rounded-md bg-stone-50 text-sm font-mono text-stone-600 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400'>
            {row.out}
          </div>
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('balance_end')}
          </span>
          <Input
            type='text'
            value={row.balance_end || ''}
            onChange={e => onUpdate(index, 'balance_end', e.target.value)}
            placeholder='0.00'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm font-mono font-semibold'
          />
        </div>
      </div>
    </div>
  );
}

interface BulkCreateFormProps {
  rows: FormRow[];
  onUpdate: (index: number, field: keyof FormRow, value: string) => void;
  onRemove: (index: number) => void;
  onAdd: () => void;
  bulkPeriodId: number;
  setBulkPeriodId: (id: number) => void;
}

function BulkCreateForm({
  rows,
  onUpdate,
  onRemove,
  onAdd,
  bulkPeriodId,
  setBulkPeriodId,
}: BulkCreateFormProps) {
  const { t } = useTranslation();
  return (
    <div className='space-y-4'>
      <div className='flex gap-4 items-center px-1'>
        <label className='text-sm font-medium w-32'>
          {t('accounting_period')} *
        </label>
        <div className='flex-1 max-w-sm'>
          <AccountingPeriodCombobox
            value={bulkPeriodId || null}
            onChange={(val: number | null) => setBulkPeriodId(val || 0)}
            modal={false}
          />
        </div>
      </div>
      <div className='space-y-2'>
        <SpreadsheetHeader mode='create' />
        {rows.map((row, index) => (
          <CreateFormRow
            key={index}
            row={row}
            index={index}
            canRemove={rows.length > 1}
            onUpdate={onUpdate}
            onRemove={onRemove}
          />
        ))}
      </div>
      <Button
        onClick={onAdd}
        variant='outline'
        size='sm'
        className='h-10 w-full border-dashed border-stone-300 text-stone-500 transition-all hover:border-orange-500/50 hover:bg-orange-50/30 hover:text-orange-600 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-orange-900/10'
      >
        <Plus className='mr-2 h-4 w-4' />
        {t('add_another_row')}
      </Button>
    </div>
  );
}

interface BulkUpdateFormProps {
  rows: ClosingBalance[];
  onUpdate: (
    index: number,
    field: keyof ClosingBalance,
    value: string | number | boolean | null,
  ) => void;
}

function BulkUpdateForm({ rows, onUpdate }: BulkUpdateFormProps) {
  return (
    <div className='space-y-2'>
      <SpreadsheetHeader mode='update' />
      <div className='space-y-2'>
        {rows.map((row, index) => (
          <UpdateFormRow
            key={row.id || index}
            row={row}
            index={index}
            onUpdate={onUpdate}
          />
        ))}
      </div>
    </div>
  );
}

interface ModalFooterProps {
  mode: 'create' | 'update';
  itemCount: number;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}

function ModalFooter({
  mode,
  itemCount,
  isPending,
  onCancel,
  onSubmit,
}: ModalFooterProps) {
  const { t } = useTranslation();

  const buttonLabel = isPending
    ? t('saving')
    : mode === 'create'
      ? t('create_count', { count: itemCount })
      : t('update_count', { count: itemCount });

  return (
    <div className='flex justify-end gap-3 p-6 pt-0'>
      <Button
        variant='outline'
        onClick={onCancel}
        className='border-stone-200 dark:border-stone-800'
        disabled={isPending}
      >
        {t('cancel')}
      </Button>
      <Button
        onClick={onSubmit}
        disabled={isPending}
        className='bg-orange-600 text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-700'
      >
        {buttonLabel}
      </Button>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function BulkOperationsModal({
  open,
  onOpenChange,
  mode,
  selectedItems,
  onSuccess,
}: BulkOperationsModalProps) {
  const { t } = useTranslation();

  const bulkCreateMutation = useBulkCreateClosingBalance();
  const bulkUpdateMutation = useBulkUpdateClosingBalance();

  const [bulkPeriodId, setBulkPeriodId] = useState<number>(0);

  const createForm = useBulkCreateForm(open, mode);
  const updateForm = useBulkUpdateForm(open, mode, selectedItems);

  useEffect(() => {
    if (open && mode === 'create') {
      setBulkPeriodId(0);
    }
  }, [open, mode]);

  const isPending =
    bulkCreateMutation.isPending || bulkUpdateMutation.isPending;

  const handleBulkCreate = useCallback(() => {
    if (!bulkPeriodId) {
      toast.error(t('accounting_period_required'));
      return;
    }

    if (!createForm.isValid) {
      toast.error(t('fill_required_fields'));
      return;
    }

    const payload: BulkCreateClosingBalancePayload = {
      accounting_period_id: bulkPeriodId,
      balances: createForm.rows.map(row => ({
        coa_id: row.coa_id,
        balance_start: row.balance_start,
        in: row.in,
        out: row.out,
        balance_end: row.balance_end,
        date: new Date().toISOString(),
      })),
    };

    bulkCreateMutation.mutate(payload, {
      onSuccess: () => {
        toast.success(
          t('closing_balances_created_successfully', {
            count: payload.balances.length,
          }),
        );
        onOpenChange(false);
        onSuccess?.();
      },
      onError: () => {
        toast.error(t('failed_to_create_closing_balances'));
      },
    });
  }, [
    bulkPeriodId,
    createForm,
    bulkCreateMutation,
    onOpenChange,
    onSuccess,
    t,
  ]);

  const handleBulkUpdate = useCallback(() => {
    if (!updateForm.isValid) {
      toast.error(t('fill_required_fields'));
      return;
    }

    const payload = {
      items: updateForm.rows.map(row => ({
        id: row.id,
        balance_end: row.balance_end,
      })),
    };

    bulkUpdateMutation.mutate(payload, {
      onSuccess: () => {
        toast.success(t('closing_balances_updated_successfully'));
        onOpenChange(false);
        onSuccess?.();
      },
      onError: () => {
        toast.error(t('failed_to_update_closing_balances'));
      },
    });
  }, [updateForm, bulkUpdateMutation, onOpenChange, onSuccess, t]);

  const handleSubmit = mode === 'create' ? handleBulkCreate : handleBulkUpdate;
  const itemCount =
    mode === 'create' ? createForm.rows.length : updateForm.rows.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] max-w-5xl flex-col overflow-hidden p-0'>
        <DialogHeader className='p-6 pb-0'>
          <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
            {mode === 'create'
              ? t('bulk_create_closing_balance')
              : t('bulk_update_closing_balance')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {mode === 'create'
              ? t('add_new_closing_balances')
              : t('update_closing_balance_details')}
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-950'>
          {mode === 'create' ? (
            <BulkCreateForm
              rows={createForm.rows}
              onUpdate={createForm.updateRow}
              onRemove={createForm.removeRow}
              onAdd={createForm.addRow}
              bulkPeriodId={bulkPeriodId}
              setBulkPeriodId={setBulkPeriodId}
            />
          ) : (
            <BulkUpdateForm
              rows={updateForm.rows}
              onUpdate={updateForm.updateRow}
            />
          )}
        </div>

        <div className='p-6 pt-4 border-t border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-950 rounded-b-lg'>
          <ModalFooter
            mode={mode}
            itemCount={itemCount}
            isPending={isPending}
            onCancel={() => onOpenChange(false)}
            onSubmit={handleSubmit}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
