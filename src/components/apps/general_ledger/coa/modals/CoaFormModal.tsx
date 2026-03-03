'use client';

import { Info } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import {
  useCreateGLAccount,
  useGetAllGLAccounts,
  useUpdateGLAccount,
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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// import type {
//   CreateCoaPayload,
//   UpdateCoaPayload,
// } from '@/helpers/utils/general_ledger/coa';
import {
  CURRENCY_EDITABLE_TYPES,
  generateChildNumber,
  generateSuggestedRootNumber,
  hasCircularReference,
  isDuplicateAccountNumber,
  validateAccountNumberFormat,
  validateParentChild,
  validateSubAccountPrefix,
} from '@/helpers/utils/general_ledger/coa';

// ============================================================================
// TYPES
// ============================================================================

interface CoaFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataToEdit?: GLAccount | null;
}

interface CoaFormData {
  account_type_id: string;
  name: string;
  description: string;
  is_auto_numbering: boolean;
  account_no: string;
  is_sub_account: boolean;
  parent_id: number | null;
  currency_id: number;
  is_fiscal: boolean;
  auto_number_id: number | null;
  opening_balance: number;
  as_of_date: string;
}

interface ValidationErrors {
  account_type_id?: string;
  name?: string;
  account_no?: string;
  parent_id?: string;
  as_of_date?: string;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CoaFormModal: React.FC<CoaFormModalProps> = ({
  open,
  onOpenChange,
  dataToEdit,
}) => {
  const { t } = useTranslation();
  const isEditMode = !!dataToEdit;

  const { data: allCoaData } = useGetAllGLAccounts({ per_page: 'all' });
  const allCoa = useMemo(() => allCoaData?.data ?? [], [allCoaData]);

  const [formData, setFormData] = useState<CoaFormData>({
    account_type_id: '',
    name: '',
    description: '',
    is_auto_numbering: false,
    account_no: '',
    is_sub_account: false,
    parent_id: null,
    currency_id: 50,
    is_fiscal: false,
    auto_number_id: null,
    opening_balance: 0,
    as_of_date: new Date().toISOString().split('T')[0],
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [_touched, setTouched] = useState<Set<string>>(new Set());

  const { mutate: create, isPending: isCreating } = useCreateGLAccount();
  const { mutate: update, isPending: isUpdating } = useUpdateGLAccount();

  const isPending = isCreating || isUpdating;

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const selectedParent = useMemo(() => {
    if (!formData.parent_id) return null;
    return allCoa.find(a => a.id === formData.parent_id) || null;
  }, [formData.parent_id, allCoa]);

  const currencyEditable = useMemo(() => {
    return CURRENCY_EDITABLE_TYPES.includes(formData.account_type_id);
  }, [formData.account_type_id]);

  const existingAccountNumbers = useMemo(() => {
    return allCoa.map(a => a.account_no);
  }, [allCoa]);

  // ============================================================================
  // VALIDATION
  // ============================================================================

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = {};

    // 1. Account Type Required
    if (!formData.account_type_id) {
      newErrors.account_type_id = t('account_type_required');
    }

    // 2. Account Number Required & Format
    if (!formData.account_no || formData.account_no.trim() === '') {
      newErrors.account_no = t('account_number_required');
    } else if (
      formData.account_no !== 'AUTO' &&
      !validateAccountNumberFormat(formData.account_no)
    ) {
      newErrors.account_no = t('account_number_invalid_format');
    }

    // 3. Account Name Required
    if (!formData.name || formData.name.trim().length === 0) {
      newErrors.name = t('account_name_required');
    }
    if (formData.name && formData.name.length > 200) {
      newErrors.name = t('max_length_exceeded', { max: 200 });
    }

    // 4. Sub-Account Logic
    if (formData.is_sub_account) {
      // Parent Required
      if (!formData.parent_id) {
        newErrors.parent_id = t('parent_account_required');
      } else {
        const parent = allCoa.find(a => a.id === formData.parent_id);

        // Parent Type Must Match
        if (parent && parent.account_type_id !== formData.account_type_id) {
          newErrors.parent_id = t('parent_type_must_match');
        }

        // Prefix Consistency (if manual numbering)
        if (!formData.is_auto_numbering && parent && formData.account_no) {
          if (
            !validateSubAccountPrefix(formData.account_no, parent.account_no)
          ) {
            newErrors.account_no = t('sub_account_must_start_with_parent', {
              parent: parent.account_no,
            });
          }
        }
      }

      // Validate Parent-Child Relationship
      if (formData.parent_id && formData.account_type_id) {
        const validation = validateParentChild({
          childId: isEditMode ? dataToEdit?.id : undefined,
          parentId: formData.parent_id,
          childAccountType: formData.account_type_id,
          allAccounts: allCoa,
        });

        if (!validation.valid) {
          newErrors.parent_id = t(validation.error || 'parent_invalid');
        }
      }
    }

    // 5. Circular Reference Check (Update only)
    if (isEditMode && formData.parent_id && dataToEdit?.id) {
      if (hasCircularReference(dataToEdit.id, formData.parent_id, allCoa)) {
        newErrors.parent_id = t('circular_reference_detected');
      }
    }

    // 6. Duplicate Check
    if (formData.account_no) {
      const isDuplicate = isEditMode
        ? isDuplicateAccountNumber(
            formData.account_no,
            existingAccountNumbers,
            dataToEdit?.id,
            allCoa,
          )
        : existingAccountNumbers.includes(formData.account_no);

      if (isDuplicate) {
        newErrors.account_no = t('account_number_duplicate');
      }
    }

    // 7. Opening Balance Date
    if (formData.opening_balance > 0 && !formData.as_of_date) {
      newErrors.as_of_date = t('as_of_date_required');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, isEditMode, dataToEdit, allCoa, existingAccountNumbers, t]);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    if (open) {
      if (dataToEdit) {
        setFormData({
          account_type_id: dataToEdit.account_type_id || '',
          name: dataToEdit.name || '',
          description: dataToEdit.description || '',
          is_auto_numbering: false,
          account_no: dataToEdit.account_no || '',
          is_sub_account: !!dataToEdit.parent_id,
          parent_id: dataToEdit.parent_id || null,
          currency_id: dataToEdit.currency_id || 50,
          is_fiscal: dataToEdit.is_fiscal || false,
          auto_number_id: dataToEdit.auto_number_id || null,
          opening_balance: dataToEdit.opening_balance
            ? parseFloat(dataToEdit.opening_balance)
            : 0,
          as_of_date:
            dataToEdit.as_of_date || new Date().toISOString().split('T')[0],
        });
      } else {
        setFormData({
          account_type_id: '',
          name: '',
          description: '',
          is_auto_numbering: false,
          account_no: '',
          is_sub_account: false,
          parent_id: null,
          currency_id: 50,
          is_fiscal: false,
          auto_number_id: null,
          opening_balance: 0,
          as_of_date: new Date().toISOString().split('T')[0],
        });
      }
      setErrors({});
      setTouched(new Set());
    }
  }, [open, dataToEdit]);

  // Currency inheritance from parent
  useEffect(() => {
    if (selectedParent && formData.is_sub_account) {
      setFormData(prev => ({
        ...prev,
        currency_id: selectedParent.currency_id,
      }));
    }
  }, [selectedParent, formData.is_sub_account]);

  useEffect(() => {
    if (!currencyEditable && formData.currency_id !== 50) {
      setFormData(prev => ({ ...prev, currency_id: 50 }));
    }
  }, [currencyEditable, formData.currency_id]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleFieldChange = useCallback(
    (field: keyof CoaFormData, value: string | number | boolean | null) => {
      setFormData(prev => ({ ...prev, [field]: value }));
      setTouched(prev => new Set(prev).add(field));

      if (errors[field as keyof ValidationErrors]) {
        setErrors(prev => ({ ...prev, [field]: undefined }));
      }
    },
    [errors],
  );

  const handleAccountTypeChange = useCallback(
    (value: string | null) => {
      if (value) {
        // Generate suggested number for root account
        const suggested = generateSuggestedRootNumber(
          value,
          existingAccountNumbers,
        );

        setFormData(prev => ({
          ...prev,
          account_type_id: value,
          account_no: suggested, // Set suggested number (user can edit)
          parent_id: null,
          is_sub_account: false,
          is_auto_numbering: false,
        }));
        setTouched(prev => new Set(prev).add('account_type_id'));
      }
    },
    [existingAccountNumbers],
  );

  const handleSubAccountToggle = useCallback((checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      is_sub_account: checked,
      parent_id: checked ? prev.parent_id : null,
      is_auto_numbering: checked,
      account_no: checked ? 'AUTO' : prev.account_no,
    }));
    if (!checked) {
      setErrors(prev => ({ ...prev, parent_id: undefined }));
    }
  }, []);

  const handleAutoNumberToggle = useCallback((checked: boolean) => {
    setFormData(prev => ({ ...prev, is_auto_numbering: checked }));
  }, []);

  /**
   * Handle parent account selection
   * If auto-numbering is ON, generate child number based on parent
   */
  const handleParentChange = useCallback(
    (parentId: number | null) => {
      setFormData(prev => {
        const newState = { ...prev, parent_id: parentId };

        if (parentId && prev.is_auto_numbering) {
          newState.account_no = 'AUTO';
        } else if (parentId) {
          const parent = allCoa.find(a => a.id === parentId);
          if (parent) {
            newState.account_no = generateChildNumber(
              parent.account_no,
              existingAccountNumbers,
            );
          }
        }

        return newState;
      });

      // Clear parent error if exists
      setErrors(prev => ({ ...prev, parent_id: undefined }));
    },
    [allCoa, existingAccountNumbers],
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm()) {
        toast.error(t('please_fix_validation_errors'));
        return;
      }

      const payload: CreateGLAccountRequest = {
        account_no: formData.account_no,
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        account_type_id: formData.account_type_id,
        currency_id: formData.currency_id,
        is_fiscal: formData.is_fiscal,
        parent_id: formData.parent_id,
        is_header: false,
        opening_balance: formData.opening_balance.toString(),
        as_of_date:
          formData.opening_balance > 0 ? formData.as_of_date : undefined,
      };

      if (isEditMode) {
        const updatePayload: UpdateGLAccountRequest = {
          ...payload,
          // Remove fields that might not be updatable or handled differently if needed
        };
        // API might expect just changed fields, but full payload is often fine if PUT
        // Removing opening balance from update if API restricts it
        delete updatePayload.opening_balance;
        delete updatePayload.as_of_date;

        update(
          { id: dataToEdit.id, data: updatePayload },
          {
            onSuccess: () => {
              toast.success(t('coa_updated_successfully'));
              onOpenChange(false);
            },
            onError: () => {
              toast.error(t('failed_to_update_coa'));
            },
          },
        );
      } else {
        create(payload, {
          onSuccess: () => {
            toast.success(t('coa_created_successfully'));
            onOpenChange(false);
          },
          onError: () => {
            toast.error(t('failed_to_create_coa'));
          },
        });
      }
    },
    [
      formData,
      isEditMode,
      dataToEdit,
      validateForm,
      create,
      update,
      onOpenChange,
      t,
    ],
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-6'>
        <DialogHeader>
          <DialogTitle className='text-stone-700 dark:text-stone-100'>
            {isEditMode ? t('edit_account') : t('create_account')}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? t('update_coa_details')
              : t('add_new_account_with_smart_features')}
          </DialogDescription>
        </DialogHeader>

        <form
          id='coa-form'
          onSubmit={handleSubmit}
          className='flex-1 overflow-y-auto space-y-4 px-1'
        >
          {/* Account Type */}
          <div className='space-y-2.5'>
            <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
              {t('account_type')} <span className='text-red-500'>*</span>
            </Label>
            <AccountTypeCombobox
              value={formData.account_type_id || null}
              onChange={handleAccountTypeChange}
              disabled={isPending || isEditMode}
              error={!!errors.account_type_id}
            />
            {isEditMode && (
              <p className='text-sm text-amber-700 dark:text-amber-400 flex items-center gap-1.5'>
                <Info className='h-3.5 w-3.5' />
                {t('account_type_locked_on_update')}
              </p>
            )}
            {errors.account_type_id && (
              <p className='text-sm font-medium text-red-600 dark:text-red-400'>
                {errors.account_type_id}
              </p>
            )}
          </div>

          {/* Sub-Account */}
          <div className='space-y-3'>
            <div className='flex items-center space-x-2.5'>
              <Checkbox
                id='is_sub_account'
                checked={formData.is_sub_account}
                onCheckedChange={handleSubAccountToggle}
                disabled={isPending || !formData.account_type_id}
              />
              <Label
                htmlFor='is_sub_account'
                className='text-sm font-semibold cursor-pointer text-stone-700 dark:text-stone-300 ml-0 mb-0'
              >
                {t('is_sub_account')}
              </Label>
            </div>

            {formData.is_sub_account && (
              <div className='space-y-2.5 pl-7 border-l-2 border-orange-300 dark:border-orange-700'>
                <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                  {t('parent_account')} <span className='text-red-500'>*</span>
                </Label>
                <CoaDropdown
                  value={formData.parent_id}
                  onChange={handleParentChange}
                  accountTypeId={formData.account_type_id}
                  disabled={isPending || !formData.account_type_id}
                  placeholder={t('select_parent_account')}
                  error={!!errors.parent_id}
                  onlyHeaders={true}
                />
                <p className='text-sm text-stone-600 dark:text-stone-400'>
                  {t('parent_must_match_account_type')}
                </p>
                {errors.parent_id && (
                  <p className='text-sm font-medium text-red-600 dark:text-red-400'>
                    {errors.parent_id}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Auto Numbering + Account Number */}
          <div className='space-y-3'>
            {!isEditMode && formData.is_sub_account && (
              <div className='flex items-center space-x-2'>
                <Switch
                  id='auto_numbering'
                  checked={formData.is_auto_numbering}
                  onCheckedChange={handleAutoNumberToggle}
                  disabled={isPending || !formData.account_type_id}
                  className='data-[state=checked]:bg-orange-500'
                />
                <Label
                  htmlFor='auto_numbering'
                  className='text-sm font-medium cursor-pointer text-stone-700 dark:text-stone-300'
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
                value={formData.account_no}
                onChange={e => handleFieldChange('account_no', e.target.value)}
                disabled={
                  isPending ||
                  (!isEditMode && formData.is_auto_numbering) ||
                  !formData.account_type_id
                }
                placeholder='1101.01'
                className={`text-base focus-visible:ring-orange-500 focus-visible:border-orange-500 ${formData.is_auto_numbering && !isEditMode ? 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400' : ''}`}
              />
              <p className='text-sm text-stone-600 dark:text-stone-400'>
                {formData.is_auto_numbering && !isEditMode
                  ? t('auto_generated_number')
                  : t('format_1234_or_1234_56')}
              </p>
              {errors.account_no && (
                <p className='text-sm font-medium text-red-600 dark:text-red-400'>
                  {errors.account_no}
                </p>
              )}
            </div>
          </div>

          {/* Account Name */}
          <div className='space-y-2.5'>
            <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
              {t('account_name')} <span className='text-red-500'>*</span>
            </Label>
            <Input
              value={formData.name}
              onChange={e => handleFieldChange('name', e.target.value)}
              disabled={isPending}
              placeholder={t('account_name_placeholder')}
              maxLength={200}
              className='text-base focus-visible:ring-orange-500 focus-visible:border-orange-500'
            />
            {errors.name && (
              <p className='text-sm font-medium text-red-600 dark:text-red-400'>
                {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div className='space-y-2.5'>
            <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
              {t('description')}
            </Label>
            <Textarea
              value={formData.description}
              onChange={e => handleFieldChange('description', e.target.value)}
              disabled={isPending}
              placeholder={t('optional_description_placeholder')}
              rows={3}
              maxLength={500}
              className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
            />
          </div>

          {/* Fiscal Checkbox */}
          <div className='flex items-center space-x-2.5'>
            <Checkbox
              id='is_fiscal'
              checked={formData.is_fiscal}
              onCheckedChange={checked =>
                handleFieldChange('is_fiscal', checked)
              }
              disabled={isPending}
            />
            <Label
              htmlFor='is_fiscal'
              className='text-sm font-semibold cursor-pointer text-stone-700 dark:text-stone-300 ml-0 mb-0'
            >
              {t('is_fiscal')}
            </Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className='h-4 w-4 text-stone-400 cursor-help' />
                </TooltipTrigger>
                <TooltipContent>
                  <p className='text-sm'>{t('fiscal_account_tooltip')}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          {/* Opening Balance */}
          {!isEditMode && (
            <div className='space-y-4 rounded-lg border border-stone-200 p-4 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/50'>
              <h4 className='text-base font-bold text-stone-800 dark:text-stone-200'>
                {t('opening_balance_section')}
              </h4>
              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-2.5'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('opening_balance')}
                  </Label>
                  <CurrencyInput
                    value={formData.opening_balance}
                    onChange={(val: number) =>
                      handleFieldChange('opening_balance', val)
                    }
                    disabled={isPending}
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
                    value={formData.as_of_date}
                    onChange={e =>
                      handleFieldChange('as_of_date', e.target.value)
                    }
                    disabled={isPending}
                    className='text-base'
                  />
                  {errors.as_of_date && (
                    <p className='text-sm font-medium text-red-600 dark:text-red-400'>
                      {errors.as_of_date}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {isEditMode && (
            <div className='p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800'>
              <p className='text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2'>
                <Info className='h-4 w-4 flex-shrink-0' />
                <span>{t('opening_balance_edit_via_journal')}</span>
              </p>
            </div>
          )}
        </form>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            {t('cancel')}
          </Button>
          <Button
            type='submit'
            form='coa-form'
            disabled={isPending}
            className='bg-orange-600 text-white hover:bg-orange-700'
          >
            {isPending ? t('saving') : isEditMode ? t('update') : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CoaFormModal;
