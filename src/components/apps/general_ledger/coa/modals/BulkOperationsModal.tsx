'use client';

import { Info, Plus, Trash } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import {
  useBulkCreateGLAccounts,
  useBulkUpdateGLAccounts,
  useGetAllGLAccounts,
} from '@/hooks/general_ledger/new/gl_account';
import {
  CreateGLAccountRequest,
  GLAccount,
  UpdateGLAccountRequest,
} from '@/hooks/general_ledger/new/gl_account/types';

import { AccountTypeCombobox } from '@/components/apps/general_ledger/account_type/AccountTypeCombobox';
import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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

// import type {
//   CreateCoaPayload,
//   UpdateCoaPayload,
// } from '@/helpers/utils/general_ledger/coa';
import {
  CURRENCY_EDITABLE_TYPES,
  generateChildNumber,
  generateSuggestedRootNumber,
} from '@/helpers/utils/general_ledger/coa';

// ============================================================================
// TYPES
// ============================================================================

interface BulkOperationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems: GLAccount[];
  onSuccess?: () => void;
}

interface FormRow {
  _id: string; // Internal ID for React keys
  id?: number; // Real ID for updates
  account_no: string;
  name: string;
  description: string;
  account_type_id: string | null;
  parent_id: number | null;
  currency_id: number;
  is_fiscal: boolean;
  is_sub_account: boolean;
  is_auto_numbering: boolean;
  opening_balance: string | number;
  as_of_date: string;
  normal_balance: string; // Keep for compatibility but usually derived
}

// ============================================================================
// ROW COMPONENT
// ============================================================================

interface BulkRowProps {
  row: FormRow;
  index: number;
  mode: 'create' | 'update';
  isLoading: boolean;
  allCoa: GLAccount[];
  existingAccountNumbers: string[];
  onChange: (
    id: string,
    field: keyof FormRow,
    value: string | number | boolean | null,
  ) => void;
  onRemove: (id: string) => void;
  canRemove: boolean;
}

const BulkRow: React.FC<BulkRowProps> = ({
  row,
  index,
  mode,
  isLoading,
  allCoa,
  existingAccountNumbers,
  onChange,
  onRemove,
  canRemove,
}) => {
  const { t } = useTranslation();

  // Computed values
  const selectedParent = useMemo(() => {
    if (!row.parent_id) return null;
    return allCoa.find(a => a.id === row.parent_id) || null;
  }, [row.parent_id, allCoa]);

  const currencyEditable = useMemo(() => {
    return row.account_type_id
      ? CURRENCY_EDITABLE_TYPES.includes(row.account_type_id)
      : false;
  }, [row.account_type_id]);

  // Currency inheritance
  useEffect(() => {
    if (selectedParent && row.is_sub_account) {
      if (row.currency_id !== selectedParent.currency_id) {
        onChange(row._id, 'currency_id', selectedParent.currency_id);
      }
    }
  }, [selectedParent, row.is_sub_account, row.currency_id, row._id, onChange]);

  // Reset currency if not editable
  useEffect(() => {
    if (!currencyEditable && row.currency_id !== 50) {
      onChange(row._id, 'currency_id', 50);
    }
  }, [currencyEditable, onChange, row._id, row.currency_id]);

  // Handlers
  const handleAccountTypeChange = (val: string | null) => {
    if (val) {
      // Generate suggested number for root account (user can edit)
      const suggested = generateSuggestedRootNumber(
        val,
        existingAccountNumbers,
      );

      onChange(row._id, 'account_type_id', val);
      onChange(row._id, 'account_no', suggested);
      onChange(row._id, 'parent_id', null);
      onChange(row._id, 'is_sub_account', false);
      onChange(row._id, 'is_auto_numbering', false);
    }
  };

  const handleSubAccountToggle = (checked: boolean) => {
    onChange(row._id, 'is_sub_account', checked);
    onChange(row._id, 'is_auto_numbering', checked); // Default to auto ON for sub-accounts
    if (checked) {
      onChange(row._id, 'account_no', 'AUTO');
    }
    if (!checked) {
      onChange(row._id, 'parent_id', null);
    }
  };

  /**
   * Handle parent account selection
   * If auto-numbering is ON, generate child number based on parent
   */
  const handleParentChange = (parentId: number | null) => {
    // Validate depth and type matches via helper if needed, but primary check here
    if (parentId) {
      const parent = allCoa.find(a => a.id === parentId);
      if (parent) {
        // Depth limit check
        const parentDepth = parent.depth_level || 0;
        if (parentDepth >= 4) {
          toast.error(t('max_depth_exceeded'));
          // Do not set parent_id
          return;
        }

        // If auto-numbering is enabled
        if (row.is_auto_numbering) {
          onChange(row._id, 'account_no', 'AUTO');
        } else {
          // Suggest next number
          const childNumber = generateChildNumber(
            parent.account_no,
            existingAccountNumbers,
          );
          onChange(row._id, 'account_no', childNumber);
        }
      }
    }
    onChange(row._id, 'parent_id', parentId);
  };

  return (
    <div className='group relative rounded-xl border-2 border-stone-200 bg-white p-5 space-y-4 transition-all hover:border-orange-200 hover:shadow-md dark:border-stone-800 dark:bg-stone-950 dark:hover:border-orange-900/30'>
      {/* Card Header with Index & Delete */}
      <div className='flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800'>
        <span className='text-base font-bold text-stone-800 dark:text-stone-200'>
          #{index + 1}
        </span>
        {mode === 'create' && canRemove && (
          <button
            type='button'
            onClick={() => onRemove(row._id)}
            disabled={isLoading}
            className='h-8 px-3 flex items-center gap-1.5 rounded-lg text-sm font-medium text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-30 transition-all'
          >
            <Trash className='h-4 w-4' />
            <span className='hidden sm:inline'>{t('remove')}</span>
          </button>
        )}
      </div>

      {/* Account Type & Sub-Account */}
      <div className='space-y-3'>
        <div className='space-y-2.5'>
          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
            {t('account_type')} <span className='text-red-500'>*</span>
          </Label>
          <AccountTypeCombobox
            value={row.account_type_id}
            onChange={handleAccountTypeChange}
            disabled={isLoading || mode === 'update'}
            modal={false}
            className='text-base'
            placeholder={t('select_account_type')}
            error={!row.account_type_id}
          />
        </div>

        {/* Sub-Account Checkbox */}
        <div className='flex items-center space-x-2.5'>
          <Checkbox
            checked={row.is_sub_account}
            onCheckedChange={handleSubAccountToggle}
            disabled={isLoading || !row.account_type_id}
            id={`sub-${row._id}`}
            className='h-4 w-4'
          />
          <Label
            htmlFor={`sub-${row._id}`}
            className='text-sm font-semibold cursor-pointer text-stone-700 dark:text-stone-300 ml-0 mb-0'
          >
            {t('is_sub_account')}
          </Label>
        </div>

        {/* Parent Account (Conditional) */}
        {row.is_sub_account && (
          <div className='space-y-2.5 pl-6 border-l-2 border-orange-300 dark:border-orange-700'>
            <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
              {t('parent_account')} <span className='text-red-500'>*</span>
            </Label>
            <CoaDropdown
              value={row.parent_id}
              onChange={handleParentChange}
              accountTypeId={row.account_type_id || undefined}
              disabled={isLoading || !row.account_type_id}
              placeholder={t('select_parent_account')}
              modal={false}
              className='text-base'
              error={row.is_sub_account && !row.parent_id}
              onlyHeaders={true}
            />
            <p className='text-sm text-stone-600 dark:text-stone-400'>
              {t('parent_must_match_account_type')}
            </p>
          </div>
        )}
      </div>

      {/* Account Number + Auto Numbering */}
      <div className='space-y-3'>
        {mode === 'create' && row.is_sub_account && (
          <div className='flex items-center space-x-2'>
            <Checkbox
              checked={row.is_auto_numbering}
              onCheckedChange={c => {
                onChange(row._id, 'is_auto_numbering', c);
                if (c) {
                  onChange(row._id, 'account_no', 'AUTO');
                }
              }}
              disabled={isLoading || !row.is_sub_account}
              id={`auto-${row._id}`}
              className='h-4 w-4 data-[state=checked]:bg-orange-500'
            />
            <Label
              htmlFor={`auto-${row._id}`}
              className='text-sm font-medium cursor-pointer text-stone-700 dark:text-stone-300 ml-0 mb-0'
            >
              {t('is_auto_numbering')}
            </Label>
          </div>
        )}

        <div className='space-y-2.5'>
          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
            {t('account_number')} <span className='text-red-500'>*</span>
          </Label>
          <Input
            value={row.account_no}
            onChange={e => onChange(row._id, 'account_no', e.target.value)}
            disabled={
              isLoading ||
              (!row.is_auto_numbering && mode === 'update') ||
              (mode === 'create' && row.is_auto_numbering) ||
              !row.account_type_id
            }
            className={cn(
              'font-mono text-base focus-visible:ring-orange-500 focus-visible:border-orange-500',
              row.is_auto_numbering &&
                'bg-stone-50 dark:bg-stone-900 text-stone-500',
            )}
            placeholder='1101.01'
          />
          <p className='text-sm text-stone-600 dark:text-stone-400'>
            {row.is_auto_numbering && mode === 'create'
              ? t('auto_generated_number')
              : t('format_1234_or_1234_56')}
          </p>
        </div>
      </div>

      {/* Account Name + Fiscal */}
      <div className='space-y-3'>
        <div className='space-y-2.5'>
          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
            {t('account_name')} <span className='text-red-500'>*</span>
          </Label>
          <Input
            value={row.name}
            onChange={e => onChange(row._id, 'name', e.target.value)}
            disabled={isLoading}
            className='text-base focus-visible:ring-orange-500 focus-visible:border-orange-500'
            placeholder={t('account_name_placeholder')}
            maxLength={200}
          />
        </div>

        <div className='flex items-center space-x-2.5'>
          <Checkbox
            checked={row.is_fiscal}
            onCheckedChange={c => onChange(row._id, 'is_fiscal', c)}
            disabled={isLoading}
            id={`fis-${row._id}`}
            className='h-4 w-4'
          />
          <Label
            htmlFor={`fis-${row._id}`}
            className='text-sm font-semibold cursor-pointer text-stone-700 dark:text-stone-300 flex items-center gap-1.5 ml-0 mb-0'
          >
            {t('is_fiscal')}
            <Info className='h-3.5 w-3.5 text-stone-400 dark:text-stone-500' />
          </Label>
        </div>
      </div>

      {/* Description */}
      <div className='space-y-2.5'>
        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
          {t('description')}
        </Label>
        <Input
          value={row.description}
          onChange={e => onChange(row._id, 'description', e.target.value)}
          disabled={isLoading}
          className='text-base focus-visible:ring-orange-500 focus-visible:border-orange-500'
          placeholder={t('optional_description')}
        />
      </div>

      {/* Opening Balance & As of Date */}
      {mode === 'create' && (
        <div className='space-y-4 rounded-lg border border-stone-200 p-4 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50'>
          <h4 className='text-sm font-bold text-stone-800 dark:text-stone-200'>
            {t('opening_balance_section')}
          </h4>
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2.5'>
              <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                {t('opening_balance')}
              </Label>
              <CurrencyInput
                value={parseFloat(String(row.opening_balance)) || 0}
                onChange={(val: number) =>
                  onChange(row._id, 'opening_balance', val)
                }
                disabled={isLoading}
                placeholder='0'
                className='text-base'
              />
            </div>
            <div className='space-y-2.5'>
              <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                {t('as_of_date')}
              </Label>
              <Input
                type='date'
                value={row.as_of_date}
                onChange={e => onChange(row._id, 'as_of_date', e.target.value)}
                disabled={isLoading}
                className='text-base'
              />
            </div>
          </div>
        </div>
      )}

      {mode === 'update' && (
        <p className='text-sm text-amber-600 dark:text-amber-400 flex items-center gap-1.5'>
          <Info className='h-4 w-4' />
          {t('edit_via_journal')}
        </p>
      )}
    </div>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const DEFAULT_ROW_DATA: Omit<FormRow, '_id'> = {
  account_no: '',
  name: '',
  description: '',
  account_type_id: null,
  parent_id: null,
  currency_id: 50,
  is_fiscal: false,
  is_sub_account: false,
  is_auto_numbering: false,
  opening_balance: 0,
  as_of_date: new Date().toISOString().split('T')[0],
  normal_balance: 'DEBIT',
};

export default function BulkOperationsModal({
  open,
  onOpenChange,
  mode,
  selectedItems,
  onSuccess,
}: BulkOperationsModalProps) {
  const { t } = useTranslation();

  // Fetch all COA for smart features
  const { data: allCoaData } = useGetAllGLAccounts({ per_page: 'all' });
  const allCoa = useMemo(() => allCoaData?.data ?? [], [allCoaData]);

  const existingAccountNumbers = useMemo(() => {
    return allCoa.map(a => a.account_no);
  }, [allCoa]);

  const [rows, setRows] = useState<FormRow[]>([
    {
      _id: crypto.randomUUID(),
      ...DEFAULT_ROW_DATA,
    },
  ]);

  const bulkCreateMutation = useBulkCreateGLAccounts();
  const bulkUpdateMutation = useBulkUpdateGLAccounts();
  const isLoading =
    bulkCreateMutation.isPending || bulkUpdateMutation.isPending;

  // Initialize
  useEffect(() => {
    if (open) {
      if (mode === 'update' && selectedItems.length > 0) {
        setRows(
          selectedItems.map(item => ({
            _id: crypto.randomUUID(),
            id: item.id,
            account_no: item.account_no,
            name: item.name,
            description: item.description || '',
            account_type_id: item.account_type_id,
            parent_id: item.parent_id || null,
            currency_id: item.currency_id || 50,
            is_fiscal: item.is_fiscal || false,
            is_sub_account: !!item.parent_id,
            is_auto_numbering: false,
            opening_balance: item.opening_balance || 0,
            as_of_date:
              item.as_of_date || new Date().toISOString().split('T')[0],
            normal_balance: 'DEBIT',
          })),
        );
      } else {
        setRows([
          {
            _id: crypto.randomUUID(),
            ...DEFAULT_ROW_DATA,
          },
        ]);
      }
    }
  }, [open, mode, selectedItems]);

  const handleChange = useCallback(
    (
      id: string,
      field: keyof FormRow,
      value: string | number | boolean | null,
    ) => {
      setRows(prev =>
        prev.map(row => {
          if (row._id === id) {
            return { ...row, [field]: value };
          }
          return row;
        }),
      );
    },
    [],
  );

  const addRow = useCallback(() => {
    setRows(prev => [
      ...prev,
      {
        _id: crypto.randomUUID(),
        ...DEFAULT_ROW_DATA,
      },
    ]);
  }, []);

  const removeRow = useCallback((id: string) => {
    setRows(prev => {
      if (prev.length <= 1) return prev;
      return prev.filter(r => r._id !== id);
    });
  }, []);

  const handleSubmit = useCallback(async () => {
    // Validate
    const validRows = rows.filter(
      row => row.account_no && row.name && row.account_type_id,
    );

    if (validRows.length === 0) {
      toast.error(t('fill_at_least_one_valid_row'));
      return;
    }

    // Check duplicates internal
    const accountNos = validRows.map(r => r.account_no);
    if (new Set(accountNos).size !== accountNos.length) {
      toast.error(t('duplicate_account_numbers_in_form'));
      return;
    }

    if (mode === 'create') {
      const payload: CreateGLAccountRequest[] = validRows.map(row => ({
        account_no: row.account_no,
        name: row.name,
        account_type_id: row.account_type_id!,
        parent_id: row.parent_id,
        currency_id: row.currency_id,
        is_fiscal: row.is_fiscal,
        is_header: false,
        opening_balance: row.opening_balance.toString(),
        as_of_date:
          Number(row.opening_balance) > 0 ? row.as_of_date : undefined,
        description: row.description || undefined,
      }));

      bulkCreateMutation.mutate(
        { items: payload },
        {
          onSuccess: () => {
            toast.success(
              t('coa_bulk_created_successfully', { count: payload.length }),
            );
            onOpenChange(false);
            onSuccess?.();
          },
          onError: () => {
            toast.error(t('failed_to_bulk_create_coa'));
          },
        },
      );
    } else {
      const payload: { id: number; data: UpdateGLAccountRequest }[] =
        validRows.map(row => ({
          id: row.id!,
          data: {
            account_no: row.account_no,
            name: row.name,
            account_type_id: row.account_type_id!,
            parent_id: row.parent_id,
            // currency_id: row.currency_id, // Often strictly controlled on update
            is_fiscal: row.is_fiscal,
            is_header: false,
            description: row.description || undefined,
            // Opening balance ignored on update
          },
        }));

      bulkUpdateMutation.mutate(
        { items: payload },
        {
          onSuccess: () => {
            toast.success(t('coa_updated_successfully'));
            onOpenChange(false);
            onSuccess?.();
          },
          onError: () => {
            toast.error(t('failed_to_update_coa'));
          },
        },
      );
    }
  }, [
    rows,
    mode,
    bulkCreateMutation,
    bulkUpdateMutation,
    onOpenChange,
    onSuccess,
    t,
  ]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] max-w-6xl flex-col overflow-hidden p-0'>
        <DialogHeader className='p-6 pb-0'>
          <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
            {mode === 'create'
              ? t('bulk_create_accounts')
              : t('bulk_update_accounts')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {mode === 'create'
              ? t('add_new_accounts_description')
              : t('update_coa_details')}
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto p-6 pt-4 bg-stone-50/50 dark:bg-stone-950 space-y-3'>
          {rows.map((row, index) => (
            <BulkRow
              key={row._id}
              row={row}
              index={index}
              mode={mode}
              isLoading={isLoading}
              allCoa={allCoa}
              existingAccountNumbers={existingAccountNumbers}
              onChange={handleChange}
              onRemove={removeRow}
              canRemove={rows.length > 1}
            />
          ))}

          {mode === 'create' && (
            <Button
              type='button'
              variant='outline'
              onClick={addRow}
              disabled={isLoading}
              className='w-full h-11 border-2 border-dashed border-stone-300 text-stone-600 font-semibold hover:border-orange-400 hover:text-orange-600 hover:bg-orange-50 dark:border-stone-700 dark:text-stone-400 dark:hover:border-orange-600 dark:hover:bg-orange-950/20 transition-all'
            >
              <Plus className='mr-2 h-4 w-4' />
              {t('add_another_row')}
            </Button>
          )}
        </div>

        <DialogFooter className='p-6 pt-4 border-t border-stone-100 dark:border-stone-800 bg-white dark:bg-stone-950 rounded-b-lg'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
            className='border-stone-200 dark:border-stone-800'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className='bg-orange-600 text-white hover:bg-orange-700'
          >
            {isLoading
              ? t('processing')
              : mode === 'create'
                ? t('create_all')
                : t('update_all')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
