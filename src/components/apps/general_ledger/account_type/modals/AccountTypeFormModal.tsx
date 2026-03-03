'use client';

import { Plus, Trash } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { AccountType } from '@/hooks/general_ledger/new/account_type/types';
import { useBulkCreateAccountTypes } from '@/hooks/general_ledger/new/account_type/useBulkCreateAccountTypes';
import { useCreateAccountType } from '@/hooks/general_ledger/new/account_type/useCreateAccountType';
import { useUpdateAccountType } from '@/hooks/general_ledger/new/account_type/useUpdateAccountType';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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

// ============================================================================
// TYPES
// ============================================================================

interface AccountTypeFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataToEdit?: AccountType | null;
  initialTab?: 'single' | 'bulk';
}

interface SingleFormData {
  code: string;
  name: string;
  normal_balance: string;
  description: string;
}

type BulkFormRow = SingleFormData;

type FormTab = 'single' | 'bulk';

const DEFAULT_FORM_DATA: SingleFormData = {
  code: '',
  name: '',
  normal_balance: 'Debit',
  description: '',
};

// ============================================================================
// HOOKS
// ============================================================================

function useSingleForm(
  dataToEdit: AccountType | null | undefined,
  open: boolean,
) {
  const [formData, setFormData] = useState<SingleFormData>(DEFAULT_FORM_DATA);

  useEffect(() => {
    if (open && dataToEdit) {
      setFormData({
        code: dataToEdit.id,
        name: dataToEdit.name_id,
        normal_balance: dataToEdit.normal_balance || 'DEBIT',
        description: dataToEdit.description || '',
      });
    } else if (open) {
      setFormData(DEFAULT_FORM_DATA);
    }
  }, [open, dataToEdit]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNormalBalanceChange = (value: string) => {
    setFormData(prev => ({ ...prev, normal_balance: value }));
  };

  return { formData, handleChange, handleNormalBalanceChange };
}

function useBulkForm(
  open: boolean,
  dataToEdit: AccountType | null | undefined,
) {
  const [rows, setRows] = useState<BulkFormRow[]>([{ ...DEFAULT_FORM_DATA }]);

  useEffect(() => {
    if (open && !dataToEdit) {
      setRows([{ ...DEFAULT_FORM_DATA }]);
    }
  }, [open, dataToEdit]);

  const handleChange = (
    index: number,
    field: keyof BulkFormRow,
    value: string,
  ) => {
    setRows(prev => {
      const newRows = [...prev];
      newRows[index] = { ...newRows[index], [field]: value };
      return newRows;
    });
  };

  const addRow = () => {
    setRows(prev => [...prev, { ...DEFAULT_FORM_DATA }]);
  };

  const removeRow = (index: number) => {
    if (rows.length > 1) {
      setRows(prev => prev.filter((_, i) => i !== index));
    }
  };

  return { rows, handleChange, addRow, removeRow };
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface TabSwitcherProps {
  activeTab: FormTab;
  onTabChange: (tab: FormTab) => void;
  t: (key: string) => string;
}

function TabSwitcher({ activeTab, onTabChange, t }: TabSwitcherProps) {
  return (
    <div className='flex w-full rounded-lg bg-stone-100 p-1 dark:bg-stone-900'>
      <button
        type='button'
        onClick={() => onTabChange('single')}
        className={`flex-1 rounded-md py-1 text-sm font-medium transition-all ${
          activeTab === 'single'
            ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
            : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
        }`}
      >
        {t('single_entry')}
      </button>
      <button
        type='button'
        onClick={() => onTabChange('bulk')}
        className={`flex-1 rounded-md py-1 text-sm font-medium transition-all ${
          activeTab === 'bulk'
            ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
            : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
        }`}
      >
        {t('bulk_entry')}
      </button>
    </div>
  );
}

interface FormFieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}

function FormField({ label, required, children }: FormFieldProps) {
  return (
    <div className='space-y-2'>
      <label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
        {label} {required && <span className='text-red-500'>*</span>}
      </label>
      {children}
    </div>
  );
}

interface SingleFormProps {
  formData: SingleFormData;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onNormalBalanceChange: (value: string) => void;
  isLoading: boolean;
  isEdit: boolean;
  canEditCode: boolean;
  t: (key: string) => string;
}

function SingleForm({
  formData,
  onChange,
  onNormalBalanceChange,
  isLoading,
  isEdit,
  canEditCode,
  t,
}: SingleFormProps) {
  return (
    <div className='space-y-4'>
      <FormField label={t('code')} required>
        <Input
          name='code'
          value={formData.code}
          onChange={onChange}
          placeholder={t('code_placeholder')}
          required
          disabled={isLoading || (isEdit && !canEditCode)}
          className='border-stone-200 bg-transparent text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
        />
      </FormField>

      <FormField label={t('name')} required>
        <Input
          name='name'
          value={formData.name}
          onChange={onChange}
          placeholder={t('name_placeholder')}
          required
          disabled={isLoading}
          className='border-stone-200 bg-transparent text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
        />
      </FormField>

      <FormField label={t('normal_balance')} required>
        <Select
          value={formData.normal_balance}
          onValueChange={onNormalBalanceChange}
          disabled={isLoading}
        >
          <SelectTrigger className='border-stone-200 bg-transparent text-stone-900 focus:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:focus:ring-orange-600'>
            <SelectValue placeholder={t('select_balance_type')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='Debit'>{t('debit')}</SelectItem>
            <SelectItem value='Credit'>{t('credit')}</SelectItem>
          </SelectContent>
        </Select>
      </FormField>

      <FormField label={t('description')}>
        <textarea
          name='description'
          value={formData.description}
          onChange={onChange}
          placeholder={t('description_placeholder')}
          disabled={isLoading}
          className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:border-orange-500 focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
        />
      </FormField>
    </div>
  );
}

interface BulkFormProps {
  rows: BulkFormRow[];
  onChange: (index: number, field: keyof BulkFormRow, value: string) => void;
  onAddRow: () => void;
  onRemoveRow: (index: number) => void;
  isLoading: boolean;
  t: (key: string) => string;
}

function BulkForm({
  rows,
  onChange,
  onAddRow,
  onRemoveRow,
  isLoading,
  t,
}: BulkFormProps) {
  return (
    <div className='space-y-4'>
      <div className='max-h-[60vh] space-y-3 overflow-y-auto'>
        {rows.map((row, index) => (
          <BulkFormRow
            key={index}
            row={row}
            index={index}
            onChange={onChange}
            onRemove={onRemoveRow}
            canRemove={rows.length > 1}
            isLoading={isLoading}
            t={t}
          />
        ))}
      </div>
      <Button
        type='button'
        variant='outline'
        onClick={onAddRow}
        className='w-full border-dashed border-stone-300 text-stone-500 hover:border-orange-500 hover:text-orange-600 dark:border-stone-700 dark:text-stone-400'
      >
        <Plus className='mr-2 h-4 w-4' /> {t('add_another_row')}
      </Button>
    </div>
  );
}

interface BulkFormRowProps {
  row: BulkFormRow;
  index: number;
  onChange: (index: number, field: keyof BulkFormRow, value: string) => void;
  onRemove: (index: number) => void;
  canRemove: boolean;
  isLoading: boolean;
  t: (key: string) => string;
}

function BulkFormRow({
  row,
  index,
  onChange,
  onRemove,
  canRemove,
  isLoading,
  t,
}: BulkFormRowProps) {
  return (
    <div className='flex items-start gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900/50'>
      <div className='grid flex-1 gap-4 md:grid-cols-12'>
        <div className='space-y-1 md:col-span-4'>
          <Input
            placeholder={t('code_required')}
            value={row.code}
            onChange={e => onChange(index, 'code', e.target.value)}
            disabled={isLoading}
            className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
          />
        </div>
        <div className='space-y-1 md:col-span-4'>
          <Input
            placeholder={t('name_required')}
            value={row.name}
            onChange={e => onChange(index, 'name', e.target.value)}
            disabled={isLoading}
            className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
          />
        </div>
        <div className='space-y-1 md:col-span-4'>
          <Select
            value={row.normal_balance}
            onValueChange={val => onChange(index, 'normal_balance', val)}
            disabled={isLoading}
          >
            <SelectTrigger className='h-8 border-stone-200 bg-white text-stone-900 focus:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'>
              <SelectValue placeholder={t('balance_short')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='Debit'>{t('debit')}</SelectItem>
              <SelectItem value='Credit'>{t('credit')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className='space-y-1 md:col-span-12'>
          <Input
            placeholder={t('description_optional')}
            value={row.description}
            onChange={e => onChange(index, 'description', e.target.value)}
            disabled={isLoading}
            className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
          />
        </div>
      </div>
      {canRemove && (
        <Button
          type='button'
          variant='ghost'
          size='icon'
          onClick={() => onRemove(index)}
          className='h-8 w-8 text-stone-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
        >
          <Trash className='h-4 w-4' />
        </Button>
      )}
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const AccountTypeFormModal: React.FC<AccountTypeFormModalProps> = ({
  open,
  onOpenChange,
  dataToEdit,
  initialTab = 'single',
}) => {
  const isEdit = !!dataToEdit;
  const { t } = useTranslation();

  // Mutations
  const createMutation = useCreateAccountType();
  const updateMutation = useUpdateAccountType();
  const bulkCreateMutation = useBulkCreateAccountTypes();

  // Form State
  const [activeTab, setActiveTab] = useState<FormTab>('single');
  const singleForm = useSingleForm(dataToEdit, open);
  const bulkForm = useBulkForm(open, dataToEdit);

  // Reset tab when modal opens
  useEffect(() => {
    if (open) {
      setActiveTab(dataToEdit ? 'single' : initialTab);
    }
  }, [open, dataToEdit, initialTab]);

  const isLoading =
    createMutation.isPending ||
    updateMutation.isPending ||
    bulkCreateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'single') {
      handleSingleSubmit();
    } else {
      handleBulkSubmit();
    }
  };

  const handleSingleSubmit = () => {
    const formattedData = {
      ...singleForm.formData,
      normal_balance: (singleForm.formData.normal_balance
        .charAt(0)
        .toUpperCase() +
        singleForm.formData.normal_balance.slice(1).toLowerCase()) as
        | 'DEBIT'
        | 'CREDIT',
    };

    if (isEdit && dataToEdit) {
      updateMutation.mutate(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        { id: String(dataToEdit.id), data: formattedData as any },
        {
          onSuccess: () => {
            toast.success(t('account_type_updated_successfully'));
            onOpenChange(false);
          },
        },
      );
    } else {
      createMutation.mutate(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        formattedData as any, // Cast to bypass new schema requirements for now
        {
          onSuccess: () => {
            toast.success(t('account_type_created_successfully'));
            onOpenChange(false);
          },
        },
      );
    }
  };

  const handleBulkSubmit = () => {
    const validRows = bulkForm.rows.filter(row => row.code && row.name);
    if (validRows.length === 0) {
      toast.error(t('fill_at_least_one_row'));
      return;
    }

    bulkCreateMutation.mutate(
      {
        items: validRows.map(
          row =>
            ({
              ...row,
              id: row.code,
              name_id: row.name,
              normal_balance:
                row.normal_balance.charAt(0).toUpperCase() +
                row.normal_balance.slice(1).toLowerCase(),
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
            }) as any,
        ),
      }, // Wrap in items object
      {
        onSuccess: () => {
          toast.success(
            t('account_types_bulk_created_successfully', {
              count: validRows.length,
            }),
          );
          onOpenChange(false);
        },
      },
    );
  };

  const getTitle = () => {
    if (isEdit) return t('account_type_edit_title');
    return activeTab === 'bulk'
      ? t('account_type_bulk_create_title')
      : t('account_type_create_title');
  };

  const getDescription = () => {
    return isEdit
      ? t('account_type_edit_description')
      : activeTab === 'bulk'
        ? t('account_type_create_description')
        : t('account_type_create_description');
  };

  const getSubmitLabel = () => {
    if (isLoading) return t('saving');
    if (isEdit) return t('update');
    if (activeTab === 'bulk')
      return `${t('create')} ${bulkForm.rows.length} ${t('items')}`;
    return t('create');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`overflow-hidden bg-white p-6 dark:bg-stone-950 ${
          activeTab === 'bulk' ? 'max-w-4xl' : 'max-w-md'
        }`}
      >
        <DialogHeader>
          <DialogTitle className='text-stone-700 dark:text-stone-100'>
            {getTitle()}
          </DialogTitle>
          <DialogDescription>{getDescription()}</DialogDescription>
        </DialogHeader>

        {!isEdit && (
          <TabSwitcher activeTab={activeTab} onTabChange={setActiveTab} t={t} />
        )}

        <form onSubmit={handleSubmit} className='space-y-4'>
          {activeTab === 'single' ? (
            <SingleForm
              formData={singleForm.formData}
              onChange={singleForm.handleChange}
              onNormalBalanceChange={singleForm.handleNormalBalanceChange}
              isLoading={isLoading}
              isEdit={isEdit}
              canEditCode={true} // All types can now edit ID
              t={t}
            />
          ) : (
            <BulkForm
              rows={bulkForm.rows}
              onChange={bulkForm.handleChange}
              onAddRow={bulkForm.addRow}
              onRemoveRow={bulkForm.removeRow}
              isLoading={isLoading}
              t={t}
            />
          )}

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              {t('cancel')}
            </Button>
            <Button
              type='submit'
              variant='default'
              disabled={isLoading}
              className='bg-orange-600 text-white hover:bg-orange-700'
            >
              {getSubmitLabel()}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AccountTypeFormModal;
