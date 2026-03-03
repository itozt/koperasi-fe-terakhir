'use client';

import { Plus, Trash } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { AccountType } from '@/hooks/general_ledger/new/account_type/types';
import { useBulkCreateAccountTypes } from '@/hooks/general_ledger/new/account_type/useBulkCreateAccountTypes';
import { useBulkUpdateAccountTypes } from '@/hooks/general_ledger/new/account_type/useBulkUpdateAccountTypes';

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
  selectedItems?: AccountType[];
  onSuccess?: () => void;
}

interface BulkCreateRow {
  code: string;
  name: string;
  normal_balance: string;
  description: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const DEFAULT_CREATE_ROW: BulkCreateRow = {
  code: '',
  name: '',
  normal_balance: 'Debit',
  description: '',
};

// ============================================================================
// HOOKS
// ============================================================================

function useBulkCreateForm(open: boolean, mode: string) {
  const [rows, setRows] = useState<BulkCreateRow[]>([
    { ...DEFAULT_CREATE_ROW },
  ]);

  useEffect(() => {
    if (open && mode === 'create') {
      setRows([{ ...DEFAULT_CREATE_ROW }]);
    }
  }, [open, mode]);

  const addRow = useCallback(() => {
    setRows(prev => [...prev, { ...DEFAULT_CREATE_ROW }]);
  }, []);

  const removeRow = useCallback((index: number) => {
    setRows(prev =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
    );
  }, []);

  const updateRow = useCallback(
    (index: number, field: keyof BulkCreateRow, value: string) => {
      setRows(prev => {
        const newRows = [...prev];
        newRows[index] = { ...newRows[index], [field]: value };
        return newRows;
      });
    },
    [],
  );

  const isValid = useMemo(
    () => rows.every(row => row.code.trim() && row.name.trim()),
    [rows],
  );

  return { rows, addRow, removeRow, updateRow, isValid };
}

function useBulkUpdateForm(
  open: boolean,
  mode: string,
  selectedItems: AccountType[],
) {
  const [rows, setRows] = useState<AccountType[]>([]);

  useEffect(() => {
    if (open && mode === 'update') {
      setRows(selectedItems.map(item => ({ ...item })));
    }
  }, [open, mode, selectedItems]);

  const updateRow = useCallback(
    (
      index: number,
      field: keyof AccountType,
      value: string | number | boolean,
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
    () => rows.every(row => row.id?.trim() && row.name_id?.trim()),
    [rows],
  );

  const hasLockedItems = false; // No can_remove field in new schema

  const hasDeletedItems = useMemo(
    () => rows.some(item => item.is_deleted),
    [rows],
  );

  return { rows, updateRow, isValid, hasLockedItems, hasDeletedItems };
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface NormalBalanceSelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function NormalBalanceSelect({
  value,
  onChange,
  disabled,
}: NormalBalanceSelectProps) {
  const { t } = useTranslation();

  const options = [
    { value: 'Debit', label: t('debit') },
    { value: 'Credit', label: t('credit') },
  ];

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className='h-9 !mt-0 text-stone-700 dark:text-stone-100'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map(option => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const SpreadsheetHeader = ({ mode }: { mode: 'create' | 'update' }) => {
  const { t } = useTranslation();
  return (
    <div className='mb-2 grid grid-cols-12 gap-3 text-xs font-semibold uppercase tracking-wider text-stone-500'>
      <div className='col-span-2'>{t('code')}</div>
      <div className={mode === 'create' ? 'col-span-3' : 'col-span-4'}>
        {t('name')}
      </div>
      <div className='col-span-2'>{t('normal_balance')}</div>
      <div className='col-span-4'>{t('description')}</div>
      {mode === 'create' && (
        <div className='col-span-1 text-center'>{t('action')}</div>
      )}
    </div>
  );
};

interface CreateFormRowProps {
  row: BulkCreateRow;
  index: number;
  canRemove: boolean;
  onUpdate: (index: number, field: keyof BulkCreateRow, value: string) => void;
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
            onChange={e => onUpdate(index, 'code', e.target.value)}
            placeholder={t('code_placeholder')}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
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
            {t('normal_balance')}
          </span>
          <NormalBalanceSelect
            value={row.normal_balance}
            onChange={value => onUpdate(index, 'normal_balance', value)}
          />
        </div>
        <div className='space-y-1 md:col-span-4'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('description')}
          </span>
          <Input
            value={row.description}
            onChange={e => onUpdate(index, 'description', e.target.value)}
            placeholder={t('description_placeholder')}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
          />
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
  row: AccountType;
  index: number;
  onUpdate: (
    index: number,
    field: keyof AccountType,
    value: string | number | boolean,
  ) => void;
}

function UpdateFormRow({ row, index, onUpdate }: UpdateFormRowProps) {
  const { t } = useTranslation();
  const isDisabled = row.is_deleted;
  const isCodeDisabled = row.is_deleted; // All items can edit ID now

  return (
    <div
      className={`group relative flex flex-col gap-3 rounded-lg border bg-stone-50/50 !p-2 transition-all hover:bg-stone-50 dark:bg-stone-900/40 dark:hover:bg-stone-900/60 md:flex-row md:items-center md:gap-3 md:border-none md:bg-transparent md:p-0 md:hover:bg-stone-50 md:dark:hover:bg-stone-900/20 ${
        row.is_deleted
          ? 'border-red-200 dark:border-red-800'
          : 'border-stone-200 dark:border-stone-800'
      }`}
    >
      <div className='grid flex-1 gap-3 md:grid-cols-12'>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('code')}
          </span>
          <Input
            value={row.id || ''}
            onChange={e => onUpdate(index, 'id', e.target.value)}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm font-mono'
            disabled={isCodeDisabled}
            placeholder={t('code_placeholder')}
          />
        </div>
        <div className='space-y-1 md:col-span-4'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('name')}
          </span>
          <Input
            value={row.name_id || ''}
            onChange={e => onUpdate(index, 'name_id', e.target.value)}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
            disabled={isDisabled}
            placeholder={t('name_placeholder')}
          />
        </div>
        <div className='space-y-1 md:col-span-2'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('normal_balance')}
          </span>
          <NormalBalanceSelect
            value={row.normal_balance}
            onChange={value => onUpdate(index, 'normal_balance', value)}
            disabled={isDisabled}
          />
        </div>
        <div className='space-y-1 md:col-span-4'>
          <span className='text-[10px] font-bold uppercase text-stone-400 md:hidden'>
            {t('description')}
          </span>
          <Input
            value={row.description || ''}
            onChange={e => onUpdate(index, 'description', e.target.value)}
            placeholder={t('description_placeholder')}
            className='h-9 !mt-0 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 shadow-sm'
            disabled={isDisabled}
          />
        </div>
      </div>
    </div>
  );
}

interface WarningBannerProps {
  variant: 'warning' | 'error';
  icon: string;
  message: string;
}

function WarningBanner({ variant, icon, message }: WarningBannerProps) {
  const variantStyles = {
    warning:
      'border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
    error:
      'border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-900/20 dark:text-red-300',
  };

  return (
    <div
      className={`mt-2 flex items-center gap-2 rounded-md border p-3 text-sm ${variantStyles[variant]}`}
    >
      <span>{icon}</span>
      <p>{message}</p>
    </div>
  );
}

interface BulkCreateFormProps {
  rows: BulkCreateRow[];
  onUpdate: (index: number, field: keyof BulkCreateRow, value: string) => void;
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
      <div className='space-y-2 pr-2'>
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
  rows: AccountType[];
  onUpdate: (
    index: number,
    field: keyof AccountType,
    value: string | number | boolean,
  ) => void;
  hasLockedItems: boolean;
  hasDeletedItems: boolean;
}

function BulkUpdateForm({
  rows,
  onUpdate,
  hasLockedItems,
  hasDeletedItems,
}: BulkUpdateFormProps) {
  const { t } = useTranslation();
  return (
    <div className='space-y-2'>
      <SpreadsheetHeader mode='update' />
      <div className='space-y-2 pr-2'>
        {rows.map((row, index) => (
          <UpdateFormRow
            key={row.id || index}
            row={row}
            index={index}
            onUpdate={onUpdate}
          />
        ))}
      </div>
      {hasLockedItems && (
        <WarningBanner
          variant='warning'
          icon='⚠️'
          message={t('system_locked_items_warning')}
        />
      )}
      {hasDeletedItems && (
        <WarningBanner
          variant='error'
          icon='🚫'
          message={t('deleted_items_cannot_update')}
        />
      )}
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

const BulkOperationsModal: React.FC<BulkOperationsModalProps> = ({
  open,
  onOpenChange,
  mode,
  selectedItems = [],
  onSuccess,
}) => {
  const { t } = useTranslation();
  const bulkCreateMutation = useBulkCreateAccountTypes();
  const bulkUpdateMutation = useBulkUpdateAccountTypes();
  const profile = useProfileStore(state => state.profile);

  const createForm = useBulkCreateForm(open, mode);
  const updateForm = useBulkUpdateForm(open, mode, selectedItems);

  const isPending =
    bulkCreateMutation.isPending || bulkUpdateMutation.isPending;

  const handleBulkCreate = useCallback(() => {
    if (!createForm.isValid) {
      toast.error(t('fill_code_and_name'));
      return;
    }

    const tenantId = profile?.affiliations?.[0]?.tenant_id || 1;

    const items = createForm.rows.map(row => ({
      tenant_id: tenantId,
      id: row.code, // Map code to id
      name_id: row.name, // Map name to name_id
      code: row.code, // Keep code if backend needs it (though id is usually the code for account types)
      name: row.name,
      normal_balance: row.normal_balance,
      description: row.description,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    })) as any;

    bulkCreateMutation.mutate(
      { items },
      {
        onSuccess: () => {
          toast.success(
            t('account_types_bulk_created_successfully', {
              count: items.length,
            }),
          );
          onOpenChange(false);
          onSuccess?.();
        },
        onError: () => {
          toast.error(t('failed_to_bulk_create_account_type'));
        },
      },
    );
  }, [createForm, profile, bulkCreateMutation, onOpenChange, onSuccess, t]);

  const handleBulkUpdate = useCallback(() => {
    if (!updateForm.isValid) {
      toast.error(t('code_and_name_required'));
      return;
    }

    const items = updateForm.rows.map(row => ({
      id: row.id,
      data: {
        name_id: row.name_id,
        normal_balance: row.normal_balance,
        description: row.description,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any,
    }));

    bulkUpdateMutation.mutate(
      { items },
      {
        onSuccess: () => {
          toast.success(t('account_type_updated_successfully'));
          onOpenChange(false);
          onSuccess?.();
        },
        onError: () => {
          toast.error(t('failed_to_update_account_type'));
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
              ? t('account_type_bulk_create_title')
              : t('account_type_bulk_update_title')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {mode === 'create'
              ? t('account_type_create_description')
              : t('account_type_edit_description', {
                  count: selectedItems.length,
                })}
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
              hasLockedItems={updateForm.hasLockedItems}
              hasDeletedItems={updateForm.hasDeletedItems}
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
};

export default BulkOperationsModal;
