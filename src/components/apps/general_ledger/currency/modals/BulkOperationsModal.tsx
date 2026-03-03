'use client';

import { Plus, Trash } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type {
  Currency,
  UpdateCurrencyRequest,
} from '@/hooks/general_ledger/new/currency/types';
import { useBulkCreateCurrencies } from '@/hooks/general_ledger/new/currency/useBulkCreateCurrencies';
import { useBulkUpdateCurrencies } from '@/hooks/general_ledger/new/currency/useBulkUpdateCurrencies';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import useProfileStore from '@/store/profile/useProfileStore';

// ============================================================================
// TYPES
// ============================================================================

interface BulkOperationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems: Currency[];
  onSuccess?: () => void;
}

interface FormRow {
  code: string;
  name: string;
  symbol: string;
  decimal_places: string;
  is_base_currency: string;
}

const DEFAULT_ROW: FormRow = {
  code: '',
  name: '',
  symbol: '',
  decimal_places: '0',
  is_base_currency: 'false',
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
    () =>
      rows.every(
        row => row.code.trim() && row.name.trim() && row.symbol.trim(),
      ),
    [rows],
  );

  return { rows, addRow, removeRow, updateRow, isValid };
}

function useBulkUpdateForm(
  open: boolean,
  mode: string,
  selectedItems: Currency[],
) {
  const [rows, setRows] = useState<Currency[]>([]);

  useEffect(() => {
    if (open && mode === 'update') {
      setRows(selectedItems.map(item => ({ ...item })));
    }
  }, [open, mode, selectedItems]);

  const updateRow = useCallback(
    (
      index: number,
      field: keyof Currency,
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
        row => row.code?.trim() && row.name?.trim() && row.symbol?.trim(),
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
      <div className='col-span-2'>{t('code')}</div>
      <div className='col-span-3'>{t('name')}</div>
      <div className='col-span-2'>{t('symbol')}</div>
      <div className='col-span-2'>{t('decimal_places')}</div>
      <div className='col-span-2'>{t('base_currency')}</div>
      {mode === 'create' && (
        <div className='col-span-1 text-center'>{t('action')}</div>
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
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('code')}
          </span>
          <Input
            value={row.code}
            onChange={e =>
              onUpdate(index, 'code', e.target.value.toUpperCase().slice(0, 3))
            }
            placeholder={t('code_placeholder')}
            maxLength={3}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm font-mono'
          />
        </div>
        <div className='space-y-1 md:col-span-3'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('name')}
          </span>
          <Input
            value={row.name}
            onChange={e => onUpdate(index, 'name', e.target.value)}
            placeholder={t('name_placeholder')}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('symbol')}
          </span>
          <Input
            value={row.symbol}
            onChange={e =>
              onUpdate(index, 'symbol', e.target.value.slice(0, 10))
            }
            placeholder={t('symbol')}
            maxLength={10}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm font-mono'
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('decimal_places')}
          </span>
          <Input
            type='number'
            value={row.decimal_places}
            onChange={e => onUpdate(index, 'decimal_places', e.target.value)}
            placeholder='0'
            min='0'
            max='6'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('base_currency')}
          </span>
          <Select
            value={row.is_base_currency}
            onValueChange={value => onUpdate(index, 'is_base_currency', value)}
          >
            <SelectTrigger className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='true'>{t('yes')}</SelectItem>
              <SelectItem value='false'>{t('no')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className='flex justify-end pt-2 md:pt-0 md:pr-4 md:col-span-1'>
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
  row: Currency;
  index: number;
  onUpdate: (
    index: number,
    field: keyof Currency,
    value: string | number | boolean | null,
  ) => void;
}

function UpdateFormRow({ row, index, onUpdate }: UpdateFormRowProps) {
  const { t } = useTranslation();

  return (
    <div className='group relative flex flex-col gap-3 rounded-lg border border-stone-200 bg-stone-50/50 !p-2 transition-all hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-900/40 dark:hover:bg-stone-900/60 md:flex-row md:items-center md:gap-3 md:border-none md:bg-transparent md:p-0 md:hover:bg-stone-50 md:dark:hover:bg-stone-900/20'>
      <div className='grid flex-1 gap-3 md:grid-cols-12'>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('code')}
          </span>
          <Input
            value={row.code || ''}
            onChange={e =>
              onUpdate(index, 'code', e.target.value.toUpperCase().slice(0, 3))
            }
            maxLength={3}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm font-mono'
            placeholder={t('code_placeholder')}
          />
        </div>
        <div className='space-y-1 md:col-span-3'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('name')}
          </span>
          <Input
            value={row.name || ''}
            onChange={e => onUpdate(index, 'name', e.target.value)}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
            placeholder={t('name_placeholder')}
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('symbol')}
          </span>
          <Input
            value={row.symbol || ''}
            onChange={e =>
              onUpdate(index, 'symbol', e.target.value.slice(0, 10))
            }
            maxLength={10}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm font-mono'
            placeholder={t('symbol')}
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('decimal_places')}
          </span>
          <Input
            type='number'
            value={row.decimal_places || 0}
            onChange={e =>
              onUpdate(index, 'decimal_places', parseInt(e.target.value) || 0)
            }
            placeholder='0'
            min='0'
            max='6'
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('base_currency')}
          </span>
          <Select
            value={row.is_base_currency ? 'true' : 'false'}
            onValueChange={val =>
              onUpdate(index, 'is_base_currency', val === 'true')
            }
          >
            <SelectTrigger className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='true'>{t('yes')}</SelectItem>
              <SelectItem value='false'>{t('no')}</SelectItem>
            </SelectContent>
          </Select>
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
}

function BulkCreateForm({
  rows,
  onUpdate,
  onRemove,
  onAdd,
}: BulkCreateFormProps) {
  const { t } = useTranslation();
  return (
    <div className='space-y-2'>
      <SpreadsheetHeader mode='create' />
      <div className='space-y-2'>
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
  rows: Currency[];
  onUpdate: (
    index: number,
    field: keyof Currency,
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
  const profile = useProfileStore(state => state.profile);

  const bulkCreateMutation = useBulkCreateCurrencies();
  const bulkUpdateMutation = useBulkUpdateCurrencies();

  const createForm = useBulkCreateForm(open, mode);
  const updateForm = useBulkUpdateForm(open, mode, selectedItems);

  const isPending =
    bulkCreateMutation.isPending || bulkUpdateMutation.isPending;

  const handleBulkCreate = useCallback(() => {
    if (!createForm.isValid) {
      toast.error(t('fill_required_fields'));
      return;
    }

    const tenantId = profile?.affiliations?.[0]?.tenant_id || 1;

    const payload = createForm.rows.map(row => ({
      tenant_id: tenantId,
      code: row.code,
      name: row.name,
      symbol: row.symbol,
      decimal_places: parseInt(row.decimal_places) || 0,
      is_base_currency: row.is_base_currency === 'true',
      is_active: true,
      default_ar_account_id: null,
      default_ap_account_id: null,
      default_adv_sales_account_id: null,
      default_adv_purchase_account_id: null,
      default_sales_disc_account_id: null,
      default_realized_gl_account_id: null,
      default_unrealized_gl_account_id: null,
    }));

    bulkCreateMutation.mutate(
      { items: payload },
      {
        onSuccess: () => {
          onOpenChange(false);
          onSuccess?.();
        },
      },
    );
  }, [createForm, profile, bulkCreateMutation, onOpenChange, onSuccess, t]);

  const handleBulkUpdate = useCallback(() => {
    if (!updateForm.isValid) {
      toast.error(t('fill_required_fields'));
      return;
    }

    const payload = updateForm.rows.map(row => ({
      id: row.id,
      data: {
        code: row.code,
        name: row.name,
        symbol: row.symbol,
        decimal_places: row.decimal_places || 0,
        is_base_currency: row.is_base_currency || false,
        is_active: row.is_active !== false,
        default_ar_account_id: row.default_ar_account_id || null,
        default_ap_account_id: row.default_ap_account_id || null,
        default_adv_sales_account_id: row.default_adv_sales_account_id || null,
        default_adv_purchase_account_id:
          row.default_adv_purchase_account_id || null,
        default_sales_disc_account_id:
          row.default_sales_disc_account_id || null,
        default_realized_gl_account_id:
          row.default_realized_gl_account_id || null,
        default_unrealized_gl_account_id:
          row.default_unrealized_gl_account_id || null,
      },
    }));

    const formattedPayload = payload.map(item => ({
      id: Number(item.id),
      data: item.data as UpdateCurrencyRequest,
    }));

    bulkUpdateMutation.mutate(
      { items: formattedPayload },
      {
        onSuccess: () => {
          onOpenChange(false);
          onSuccess?.();
        },
      },
    );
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
              ? t('bulk_create_currency')
              : t('bulk_update_currency')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {mode === 'create'
              ? t('add_new_currencies')
              : t('update_currency_details')}
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-950'>
          {mode === 'create' ? (
            <BulkCreateForm
              rows={createForm.rows}
              onUpdate={createForm.updateRow}
              onRemove={createForm.removeRow}
              onAdd={createForm.addRow}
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
