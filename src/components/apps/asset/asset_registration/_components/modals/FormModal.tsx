'use client';

import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns/format';
import { Lock } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useGetAllAssetCategory } from '@/hooks/fixed_asset/asset_category/useGetAllAssetCategory';
import { useCreateAsset } from '@/hooks/fixed_asset/asset_registration/useCreateAsset';
import { useGetAssetByPkid } from '@/hooks/fixed_asset/asset_registration/useGetAssetByPkid';
import { useUpdateAsset } from '@/hooks/fixed_asset/asset_registration/useUpdateAsset';
import { useGetFiscalTypeForDropdown } from '@/hooks/fixed_asset/fiscal_type/useGetFiscalTypeForDropdown';
import { useGetAssetGroupForDropdown } from '@/hooks/fixed_asset/group/useGetAssetGroupForDropdown';
import { useGetAssetNumberGroupForDropdown } from '@/hooks/fixed_asset/number_group/useGetAssetNumberGroupForDropdown';
import { useSessionStorage } from '@/hooks/useSessionStorage';

import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CurrencyInput } from '@/components/ui/currency-input';
import { DatePickerInput } from '@/components/ui/date-picker-input';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import {
  AssetApiPayload,
  AssetDetail,
} from '@/helpers/utils/fixed_asset/asset_registration';

import { ApiError } from '@/types/api/core';

// ============================================================================
// TYPES
// ============================================================================

interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: number | null;
  onSuccess?: () => void;
}

interface FormData {
  pkid?: number;
  name: string;
  type_of_asset: string;
  price: number | string;
  purchase_date: string;
  quantity: number | string;
  total_price: number | string;
  book_value: number | string;
  residual_value: number | string;
  address: string;
  department: string;
  description: string;
  monthly_depreciation_tax: number | string;
  actual_hours_per_day: number | string;
  actual_days_per_week: number | string;
  status: string;
  supplier: string;
  start_depreciation_date: string;
  account_of_asset: string;
  account_modal_asset: string;
  account_depreciation_expense_asset: string;
  account_accumulated_depreciation_asset: string;
  category_pkid: number | string;
  fiscal_type_pkid: number | string;
  group_pkid: number | string;
  number_group_pkid: number | string;
  is_machine: boolean;
  code_of_asset?: string;
}

interface ValidationErrors {
  [key: string]: string;
}

interface DropdownItem {
  pkid?: number;
  id?: number;
  name?: string;
  category_name?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const INITIAL_STATE: FormData = {
  name: '',
  type_of_asset: 'Berwujud',
  price: '',
  purchase_date: '',
  quantity: '',
  total_price: '',
  book_value: 0,
  residual_value: 0,
  address: '',
  department: '',
  description: '',
  monthly_depreciation_tax: '',
  actual_hours_per_day: '',
  actual_days_per_week: '',
  status: 'DRAFT',
  supplier: '',
  start_depreciation_date: '',
  account_of_asset: '',
  account_modal_asset: '',
  account_depreciation_expense_asset: '',
  account_accumulated_depreciation_asset: '',
  category_pkid: '',
  fiscal_type_pkid: '',
  group_pkid: '',
  number_group_pkid: '',
  is_machine: false,
};

const ASSET_TYPES = [
  { value: 'Berwujud', label: 'tangible' },
  { value: 'Tidak Berwujud', label: 'intangible' },
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const FormModal: React.FC<FormModalProps> = ({
  open,
  onOpenChange,
  editId,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  // Mode identification
  const isEditMode = !!editId;

  // Form state
  const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isInitialized, setIsInitialized] = useState(false);

  // API Hooks
  const { mutate: createAsset, isPending: isCreating } = useCreateAsset();
  const { mutate: updateAsset, isPending: isUpdating } = useUpdateAsset();
  const isPending = isCreating || isUpdating;

  // Data loading
  const { data: assetDetail } = useGetAssetByPkid(
    editId || 0,
    !!editId && open,
  ) as { data: AssetDetail | undefined };

  // Financial Lock Logic: Active assets cannot have financial fields edited
  const isApproved = useMemo(() => {
    return isEditMode && assetDetail?.status?.toUpperCase() === 'ACTIVE';
  }, [isEditMode, assetDetail?.status]);

  const isFinancialLocked = isApproved;

  // Session storage
  const sessionKey = useMemo(() => `asset-form-${editId || 'new'}`, [editId]);
  const [_sessionData, saveToSession, clearSession] =
    useSessionStorage<FormData>(sessionKey, INITIAL_STATE);

  // Master data
  const { data: categories } = useGetAllAssetCategory();
  const { data: fiscalTypes } = useGetFiscalTypeForDropdown();
  const { data: groups } = useGetAssetGroupForDropdown();
  const { data: numberGroups } = useGetAssetNumberGroupForDropdown();

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  useEffect(() => {
    if (open && !isInitialized) {
      if (editId && assetDetail) {
        const mappedData: FormData = {
          pkid: assetDetail.id,
          name: assetDetail.name || '',
          type_of_asset: assetDetail.type_of_asset
            ? assetDetail.type_of_asset.charAt(0).toUpperCase() +
              assetDetail.type_of_asset.slice(1)
            : 'Berwujud',
          price: assetDetail.price ?? '',
          purchase_date: assetDetail.purchase_date
            ? new Date(assetDetail.purchase_date).toISOString().split('T')[0]
            : '',
          quantity: assetDetail.quantity ?? '',
          total_price: assetDetail.total_price ?? 0,
          book_value: assetDetail.book_value ?? '',
          residual_value: assetDetail.residual_value ?? '',
          address: assetDetail.address || '',
          department: assetDetail.department || '',
          description: assetDetail.description || '',
          monthly_depreciation_tax: assetDetail.monthly_depreciation_tax ?? '',
          actual_hours_per_day: assetDetail.actual_hours_per_day ?? '',
          actual_days_per_week: assetDetail.actual_days_per_week ?? '',
          status: assetDetail.status || 'DRAFT',
          supplier: assetDetail.supplier || '',
          start_depreciation_date: assetDetail.start_depreciation_date
            ? new Date(assetDetail.start_depreciation_date)
                .toISOString()
                .split('T')[0]
            : '',
          account_of_asset: String(assetDetail.account_of_asset ?? ''),
          account_modal_asset: String(assetDetail.account_modal_asset ?? ''),
          account_depreciation_expense_asset: String(
            assetDetail.account_depreciation_expense_asset ?? '',
          ),
          account_accumulated_depreciation_asset: String(
            assetDetail.account_accumulated_depreciation_asset ?? '',
          ),
          category_pkid: assetDetail.category_id ?? '',
          fiscal_type_pkid: assetDetail.fiscal_type_id ?? '',
          group_pkid: assetDetail.group_id ?? '',
          number_group_pkid: assetDetail.number_group_id ?? '',
          is_machine:
            (Number(assetDetail.actual_hours_per_day) || 0) > 0 ||
            (Number(assetDetail.actual_days_per_week) || 0) > 0,
          code_of_asset: assetDetail.code_of_asset,
        };
        setFormData(mappedData);
        setIsInitialized(true);
      } else if (!editId) {
        setFormData(INITIAL_STATE);
        clearSession();
        setIsInitialized(true);
      }
    }
  }, [open, isInitialized, editId, assetDetail, clearSession]);

  // Reset when modal closes
  useEffect(() => {
    if (!open) {
      setIsInitialized(false);
    }
  }, [open]);

  // ============================================================================
  // CALLBACKS
  // ============================================================================

  const handleInputChange = useCallback(
    (field: keyof FormData, value: string | number | boolean) => {
      // Don't prevent updates entirely, rely on disabled props for locked fields
      // But double check here for safety on locked fields
      if (isFinancialLocked) {
        const lockedFields = [
          'name',
          'type_of_asset',
          'price',
          'quantity',
          'purchase_date',
          'start_depreciation_date',
          'fiscal_type_pkid',
          'category_pkid',
          'account_of_asset',
          'account_modal_asset',
          'account_depreciation_expense_asset',
          'account_accumulated_depreciation_asset',
          'is_machine',
          'actual_hours_per_day',
          'actual_days_per_week',
          'residual_value',
          'group_pkid',
          'number_group_pkid',
        ];
        if (lockedFields.includes(field)) return;
      }

      const newData = { ...formData, [field]: value };

      if (field === 'price' || field === 'quantity') {
        const price = parseFloat(
          String(field === 'price' ? value : formData.price),
        );
        const qty = parseFloat(
          String(field === 'quantity' ? value : formData.quantity),
        );
        if (!isNaN(price) && !isNaN(qty)) {
          newData.total_price = price * qty;
        }
      }

      setFormData(newData);
      saveToSession(newData); // Always save session

      if (errors[field]) {
        setErrors(prev => {
          const next = { ...prev };
          delete next[field];
          return next;
        });
      }
    },
    [formData, errors, saveToSession, isFinancialLocked],
  );

  const validateForm = useCallback((): boolean => {
    const newErrors: ValidationErrors = {};

    if (!formData.name?.trim()) {
      newErrors.name = t('name_required');
    }
    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = t('price_required');
    }
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      newErrors.quantity = t('quantity_required');
    }
    if (!formData.purchase_date) {
      newErrors.purchase_date = t('purchase_date_required');
    }
    if (!formData.start_depreciation_date) {
      newErrors.start_depreciation_date = t('start_depreciation_date_required');
    }
    if (!formData.category_pkid) {
      newErrors.category_pkid = t('category_required');
    }
    if (
      formData.residual_value === '' ||
      formData.residual_value === null ||
      formData.residual_value === undefined
    ) {
      newErrors.residual_value = t('residual_value_required');
    }
    if (!formData.fiscal_type_pkid) {
      newErrors.fiscal_type_pkid = t('fiscal_type_required');
    }
    if (!formData.account_of_asset) {
      newErrors.account_of_asset = t('account_required');
    }
    if (!formData.account_modal_asset) {
      newErrors.account_modal_asset = t('account_required');
    }
    if (!formData.account_depreciation_expense_asset) {
      newErrors.account_depreciation_expense_asset = t('account_required');
    }
    if (!formData.account_accumulated_depreciation_asset) {
      newErrors.account_accumulated_depreciation_asset = t('account_required');
    }

    if (formData.is_machine) {
      if (!formData.actual_hours_per_day) {
        newErrors.actual_hours_per_day = t('actual_hours_per_day_required');
      }
      if (!formData.actual_days_per_week) {
        newErrors.actual_days_per_week = t('actual_days_per_week_required');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, t]);

  const handleSubmit = useCallback(() => {
    if (!validateForm()) {
      toast.error(t('please_fix_errors_before_submitting'));
      return;
    }

    const payload: Record<string, unknown> = {
      name: formData.name,
      type_of_asset: formData.type_of_asset,
      price: Number(formData.price),
      purchase_date: formData.purchase_date,
      quantity: Number(formData.quantity),
      total_price: Number(formData.total_price),
      book_value:
        formData.book_value !== '' ? Number(formData.book_value) : undefined,
      residual_value:
        formData.residual_value !== ''
          ? Number(formData.residual_value)
          : undefined,
      address: formData.address,
      department: formData.department,
      description: formData.description,
      supplier: formData.supplier,
      category_id: Number(formData.category_pkid),
      fiscal_type_id: Number(formData.fiscal_type_pkid),
      group_id: Number(formData.group_pkid),
      number_group_id: Number(formData.number_group_pkid),
      account_of_asset: Number(formData.account_of_asset),
      account_modal_asset: Number(formData.account_modal_asset),
      account_depreciation_expense_asset: Number(
        formData.account_depreciation_expense_asset,
      ),
      account_accumulated_depreciation_asset: Number(
        formData.account_accumulated_depreciation_asset,
      ),
      start_depreciation_date: formData.start_depreciation_date,
    };

    if (formData.is_machine) {
      payload.actual_hours_per_day = Number(formData.actual_hours_per_day);
      payload.actual_days_per_week = Number(formData.actual_days_per_week);
    }

    if (isEditMode) {
      updateAsset(
        { pkid: editId, data: payload as unknown as AssetApiPayload },
        {
          onSuccess: () => {
            toast.success(t('asset_updated_successfully'));
            queryClient.invalidateQueries({ queryKey: ['listAsset'] });
            queryClient.invalidateQueries({ queryKey: [editId] });
            clearSession();
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (error: ApiError | Error | unknown) => {
            toast.error(
              (error as ApiError)?.message || t('failed_to_update_asset'),
            );
          },
        },
      );
    } else {
      createAsset(payload as unknown as AssetApiPayload, {
        onSuccess: () => {
          toast.success(t('asset_created_successfully'));
          queryClient.invalidateQueries({ queryKey: ['listAsset'] });
          clearSession();
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (error: ApiError | Error | unknown) => {
          toast.error(
            (error as ApiError)?.message || t('failed_to_create_asset'),
          );
        },
      });
    }
  }, [
    formData,
    isEditMode,
    editId,
    validateForm,
    createAsset,
    updateAsset,
    clearSession,
    t,
    onOpenChange,
    onSuccess,
    queryClient,
  ]);

  const handleClose = useCallback(() => {
    setErrors({});
    onOpenChange(false);
  }, [onOpenChange]);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const renderLockedIcon = () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Lock className='w-3 h-3 ml-2 text-stone-400 inline cursor-help' />
        </TooltipTrigger>
        <TooltipContent>
          <p className='text-xs'>Locked due to Active status</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className='max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
        <DialogHeader className='px-4 py-3 border-b border-stroke'>
          <DialogTitle className='text-lg font-semibold text-font-teks-tebal flex items-center justify-between'>
            <span>
              {isEditMode ? t('edit_asset') : t('register_new_asset')}
            </span>
            {isFinancialLocked && (
              <span className='text-xs font-normal px-2 py-1 bg-blue-100 text-blue-700 rounded-full border border-blue-200'>
                Active Asset
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? t('update_asset_details')
              : t('register_new_asset_desc')}
          </DialogDescription>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto min-h-0 bg-stone-50/30 dark:bg-stone-950'>
          <div className='p-6 pb-10'>
            <Tabs defaultValue='basic' className='w-full'>
              <TabsList className='grid w-full grid-cols-3 mb-6'>
                <TabsTrigger value='basic'>{t('basic_info')}</TabsTrigger>
                <TabsTrigger value='location'>{t('location_info')}</TabsTrigger>
                <TabsTrigger value='accounts'>{t('gl_accounts')}</TabsTrigger>
              </TabsList>

              {/* Basic Information Tab */}
              <TabsContent value='basic' className='space-y-6 px-1'>
                <div className='grid grid-cols-12 gap-x-6 gap-y-5'>
                  {/* Row 1: Name (Full Width) */}
                  <div className='col-span-12'>
                    <Label
                      htmlFor='name'
                      className='text-sm font-bold text-stone-800 dark:text-stone-100'
                    >
                      {t('name')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <Input
                      id='name'
                      value={formData.name}
                      onChange={e => handleInputChange('name', e.target.value)}
                      placeholder={t('enter_asset_name')}
                      disabled={isPending || isFinancialLocked}
                      className='mt-1.5 border-stone-300 focus:border-orange-500 focus:ring-orange-200 text-stone-900 font-medium h-10 bg-white'
                    />
                    {errors.name && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Row 2: Asset Type, Category, Fiscal Type */}
                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='type_of_asset'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('asset_type')}{' '}
                      {isFinancialLocked && renderLockedIcon()}
                    </Label>
                    <Select
                      value={formData.type_of_asset}
                      onValueChange={value =>
                        handleInputChange('type_of_asset', value)
                      }
                      disabled={isPending || isFinancialLocked}
                    >
                      <SelectTrigger className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white overflow-hidden'>
                        <SelectValue placeholder={t('select_asset_type')} />
                      </SelectTrigger>
                      <SelectContent>
                        {ASSET_TYPES.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            {t(type.label)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='category'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('category')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <Select
                      value={String(formData.category_pkid)}
                      onValueChange={value =>
                        handleInputChange('category_pkid', value)
                      }
                      disabled={isPending || isFinancialLocked}
                    >
                      <SelectTrigger className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white overflow-hidden'>
                        <SelectValue placeholder={t('select_category')} />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(categories?.data) &&
                          (categories.data as DropdownItem[]).map(
                            (cat, index) => (
                              <SelectItem
                                key={`cat-${cat.pkid ?? cat.id}-${index}`}
                                value={String(cat.pkid ?? cat.id)}
                              >
                                {cat.category_name ?? cat.name}
                              </SelectItem>
                            ),
                          )}
                      </SelectContent>
                    </Select>
                    {errors.category_pkid && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.category_pkid}
                      </p>
                    )}
                  </div>

                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='fiscal_type'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('fiscal_type')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <Select
                      value={String(formData.fiscal_type_pkid)}
                      onValueChange={value =>
                        handleInputChange('fiscal_type_pkid', value)
                      }
                      disabled={isPending || isFinancialLocked}
                    >
                      <SelectTrigger className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white overflow-hidden'>
                        <SelectValue placeholder={t('select_fiscal_type')} />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(fiscalTypes) &&
                          (fiscalTypes as DropdownItem[]).map((ft, index) => (
                            <SelectItem
                              key={`ft-${ft.pkid ?? ft.id}-${index}`}
                              value={String(ft.pkid ?? ft.id)}
                            >
                              {ft.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {errors.fiscal_type_pkid && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.fiscal_type_pkid}
                      </p>
                    )}
                  </div>

                  {/* Row 3: Group, Number Group, Supplier */}
                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='group'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('group')} {isFinancialLocked && renderLockedIcon()}
                    </Label>
                    <Select
                      value={String(formData.group_pkid)}
                      onValueChange={value =>
                        handleInputChange('group_pkid', value)
                      }
                      disabled={isPending || isFinancialLocked}
                    >
                      <SelectTrigger className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white overflow-hidden'>
                        <SelectValue placeholder={t('select_group')} />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(groups) &&
                          (groups as DropdownItem[]).map((g, index) => (
                            <SelectItem
                              key={`group-${g.pkid ?? g.id}-${index}`}
                              value={String(g.pkid ?? g.id)}
                            >
                              {g.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='number_group'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('number_group')}{' '}
                      {isFinancialLocked && renderLockedIcon()}
                    </Label>
                    <Select
                      value={String(formData.number_group_pkid)}
                      onValueChange={value =>
                        handleInputChange('number_group_pkid', value)
                      }
                      disabled={
                        isPending ||
                        isFinancialLocked ||
                        (isEditMode && !!formData.code_of_asset)
                      }
                    >
                      <SelectTrigger className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white overflow-hidden'>
                        <SelectValue placeholder={t('select_number_group')} />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.isArray(numberGroups) &&
                          (numberGroups as DropdownItem[]).map((ng, index) => (
                            <SelectItem
                              key={`ng-${ng.pkid ?? ng.id}-${index}`}
                              value={String(ng.pkid ?? ng.id)}
                            >
                              {ng.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='supplier'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('supplier')}
                    </Label>
                    <Input
                      id='supplier'
                      value={formData.supplier}
                      onChange={e =>
                        handleInputChange('supplier', e.target.value)
                      }
                      placeholder={t('enter_supplier')}
                      disabled={isPending}
                      className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white'
                    />
                  </div>

                  {/* Row 4: Purchase Info */}
                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='purchase_date'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('purchase_date')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <DatePickerInput
                      value={
                        formData.purchase_date
                          ? new Date(formData.purchase_date)
                          : null
                      }
                      onChange={(date: Date | null) =>
                        handleInputChange(
                          'purchase_date',
                          date ? format(date, 'yyyy-MM-dd') : '',
                        )
                      }
                      placeholder={t('select_date')}
                      disabled={isFinancialLocked}
                      className='mt-1.5 w-full border-stone-300 text-stone-900 h-10 bg-white'
                    />
                    {errors.purchase_date && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.purchase_date}
                      </p>
                    )}
                  </div>

                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='price'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('unit_price')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <CurrencyInput
                      value={Number(formData.price) || 0}
                      onChange={value => handleInputChange('price', value)}
                      placeholder={t('enter_price')}
                      disabled={isPending || isFinancialLocked}
                      className='mt-1.5 h-10 bg-white'
                      isError={!!errors.price}
                    />
                    {errors.price && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.price}
                      </p>
                    )}
                  </div>

                  <div className='col-span-12 md:col-span-4'>
                    <Label
                      htmlFor='quantity'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('quantity')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <CurrencyInput
                      value={Number(formData.quantity) || 0}
                      onChange={value => handleInputChange('quantity', value)}
                      placeholder={t('enter_quantity')}
                      disabled={isPending || isFinancialLocked}
                      className='mt-1.5 h-10 bg-white'
                      prefix=''
                      isError={!!errors.quantity}
                    />
                    {errors.quantity && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.quantity}
                      </p>
                    )}
                  </div>

                  {/* Row 5: Financials */}
                  <div className='col-span-12 md:col-span-6'>
                    <Label className='text-sm font-semibold text-stone-800 dark:text-stone-200'>
                      {t('total_price')}{' '}
                      {isFinancialLocked && renderLockedIcon()}
                    </Label>
                    <CurrencyInput
                      value={Number(formData.total_price) || 0}
                      onChange={() => {}}
                      disabled
                      className='mt-1.5 bg-stone-50 text-stone-600 font-bold border-stone-200 h-10'
                    />
                  </div>

                  <div className='col-span-12 md:col-span-6'>
                    <Label
                      htmlFor='residual_value'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('residual_value')}{' '}
                      {isFinancialLocked ? (
                        renderLockedIcon()
                      ) : (
                        <span className='text-red-500'>*</span>
                      )}
                    </Label>
                    <CurrencyInput
                      value={Number(formData.residual_value) || 0}
                      onChange={value =>
                        handleInputChange('residual_value', value)
                      }
                      placeholder={t('enter_residual_value')}
                      disabled={isPending || isFinancialLocked}
                      className='mt-1.5 h-10 bg-white'
                      isError={!!errors.residual_value}
                    />
                    {errors.residual_value && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 mt-1'>
                        {errors.residual_value}
                      </p>
                    )}
                  </div>

                  {/* Row 6: Description */}
                  <div className='col-span-12'>
                    <Label
                      htmlFor='description'
                      className='text-sm font-semibold text-stone-800 dark:text-stone-200'
                    >
                      {t('description')}
                    </Label>
                    <Input
                      id='description'
                      value={formData.description}
                      onChange={e =>
                        handleInputChange('description', e.target.value)
                      }
                      placeholder={t('enter_description')}
                      disabled={isPending}
                      className='mt-1.5 border-stone-300 text-stone-900 h-10 bg-white'
                    />
                  </div>

                  {/* Row 7: Machine Checkbox */}
                  <div className='col-span-12 bg-stone-50 dark:bg-stone-900 p-4 rounded-lg border border-stone-200 dark:border-stone-800'>
                    <div className='flex items-center gap-2'>
                      <Checkbox
                        id='is_machine'
                        checked={formData.is_machine}
                        onCheckedChange={checked =>
                          handleInputChange('is_machine', checked as boolean)
                        }
                        disabled={isPending || isFinancialLocked}
                      />
                      <Label
                        htmlFor='is_machine'
                        className='text-stone-900 dark:text-stone-100 font-bold cursor-pointer !mb-0'
                      >
                        {t('is_machine')}{' '}
                        {isFinancialLocked && renderLockedIcon()}
                      </Label>
                    </div>

                    {formData.is_machine && (
                      <div className='grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-1 mt-4'>
                        <div>
                          <Label
                            htmlFor='actual_hours_per_day'
                            className='text-stone-700 dark:text-stone-300'
                          >
                            {t('actual_hours_per_day')}{' '}
                            {isFinancialLocked ? (
                              renderLockedIcon()
                            ) : (
                              <span className='text-red-500'>*</span>
                            )}
                          </Label>
                          <CurrencyInput
                            value={Number(formData.actual_hours_per_day) || 0}
                            onChange={value =>
                              handleInputChange('actual_hours_per_day', value)
                            }
                            placeholder={t('enter_actual_hours')}
                            disabled={isPending || isFinancialLocked}
                            className='mt-1 h-10 bg-white'
                            prefix=''
                            isError={!!errors.actual_hours_per_day}
                          />
                          {errors.actual_hours_per_day && (
                            <p className='text-sm text-red-600 dark:text-red-400 mt-1'>
                              {errors.actual_hours_per_day}
                            </p>
                          )}
                        </div>

                        <div>
                          <Label
                            htmlFor='actual_days_per_week'
                            className='text-stone-700 dark:text-stone-300'
                          >
                            {t('actual_days_per_week')}{' '}
                            {isFinancialLocked ? (
                              renderLockedIcon()
                            ) : (
                              <span className='text-red-500'>*</span>
                            )}
                          </Label>
                          <CurrencyInput
                            value={Number(formData.actual_days_per_week) || 0}
                            onChange={value =>
                              handleInputChange('actual_days_per_week', value)
                            }
                            placeholder={t('enter_actual_days')}
                            disabled={isPending || isFinancialLocked}
                            className='mt-1 h-10 bg-white'
                            prefix=''
                            isError={!!errors.actual_days_per_week}
                          />
                          {errors.actual_days_per_week && (
                            <p className='text-sm text-red-600 dark:text-red-400 mt-1'>
                              {errors.actual_days_per_week}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* Location Information Tab */}
              <TabsContent value='location' className='space-y-4 px-1'>
                <div>
                  <Label
                    htmlFor='address'
                    className='text-stone-700 dark:text-stone-300'
                  >
                    {t('address')}
                    {isApproved && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Lock className='ml-1 inline h-3 w-3 text-stone-400' />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className='text-xs'>
                              Locked: Change via Asset Transfer
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </Label>
                  <Input
                    id='address'
                    value={formData.address}
                    onChange={e => handleInputChange('address', e.target.value)}
                    placeholder={t('enter_address')}
                    disabled={isPending || isApproved}
                    className='mt-1 h-10 border-stone-300 bg-white'
                  />
                </div>

                <div>
                  <Label
                    htmlFor='department'
                    className='text-stone-700 dark:text-stone-300'
                  >
                    {t('department')}
                    {isApproved && (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Lock className='ml-1 inline h-3 w-3 text-stone-400' />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className='text-xs'>
                              Locked: Change via Asset Transfer
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                  </Label>
                  <Input
                    id='department'
                    value={formData.department}
                    onChange={e =>
                      handleInputChange('department', e.target.value)
                    }
                    placeholder={t('enter_department')}
                    disabled={isPending || isApproved}
                    className='mt-1 h-10 border-stone-300 bg-white'
                  />
                </div>

                <div>
                  <Label
                    htmlFor='start_depreciation_date'
                    className='text-stone-700 dark:text-stone-300'
                  >
                    {t('start_depreciation_date')}{' '}
                    {isFinancialLocked && renderLockedIcon()}
                  </Label>
                  <DatePickerInput
                    value={
                      formData.start_depreciation_date
                        ? new Date(formData.start_depreciation_date)
                        : null
                    }
                    onChange={(date: Date | null) =>
                      handleInputChange(
                        'start_depreciation_date',
                        date ? format(date, 'yyyy-MM-dd') : '',
                      )
                    }
                    placeholder={t('select_date')}
                    disabled={isFinancialLocked}
                    className='mt-1 w-full border-stone-300 text-stone-900 h-10 bg-white'
                  />
                </div>
              </TabsContent>

              {/* GL Accounts Tab */}
              <TabsContent value='accounts' className='space-y-4 px-1'>
                <div className='bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3 mb-4'>
                  <p className='text-sm text-blue-800 dark:text-blue-300'>
                    {t('account_mapping_info')}
                  </p>
                </div>

                <div>
                  <Label className='text-stone-700 dark:text-stone-300'>
                    {t('account_of_asset')}{' '}
                    {isFinancialLocked ? (
                      renderLockedIcon()
                    ) : (
                      <span className='text-red-500'>*</span>
                    )}
                  </Label>
                  {isFinancialLocked ? (
                    <Input
                      value={
                        assetDetail?.account_of_asset_detail?.name ||
                        formData.account_of_asset
                      }
                      disabled
                      className='mt-1.5 bg-stone-50 border-stone-200 text-stone-900 font-medium h-10'
                    />
                  ) : (
                    <CoaDropdown
                      value={Number(formData.account_of_asset) || null}
                      onChange={id =>
                        handleInputChange('account_of_asset', String(id || ''))
                      }
                      disabled={isPending}
                      accountTypeId='FIXED_ASSET'
                    />
                  )}
                  {errors.account_of_asset && (
                    <p className='text-sm text-red-600 dark:text-red-400 mt-1'>
                      {errors.account_of_asset}
                    </p>
                  )}
                </div>

                <div>
                  <Label className='text-stone-700 dark:text-stone-300'>
                    {t('account_modal_asset')}{' '}
                    {isFinancialLocked ? (
                      renderLockedIcon()
                    ) : (
                      <span className='text-red-500'>*</span>
                    )}
                  </Label>
                  {isFinancialLocked ? (
                    <Input
                      value={
                        assetDetail?.account_modal_asset_detail?.name ||
                        formData.account_modal_asset
                      }
                      disabled
                      className='mt-1.5 bg-stone-50 border-stone-200 text-stone-900 font-medium h-10'
                    />
                  ) : (
                    <CoaDropdown
                      value={Number(formData.account_modal_asset) || null}
                      onChange={id =>
                        handleInputChange(
                          'account_modal_asset',
                          String(id || ''),
                        )
                      }
                      disabled={isPending}
                      accountTypeId='EQUITY'
                    />
                  )}
                  {errors.account_modal_asset && (
                    <p className='text-sm text-red-600 dark:text-red-400 mt-1'>
                      {errors.account_modal_asset}
                    </p>
                  )}
                </div>

                <div>
                  <Label className='text-stone-700 dark:text-stone-300'>
                    {t('depreciation_expense_account')}{' '}
                    {isFinancialLocked ? (
                      renderLockedIcon()
                    ) : (
                      <span className='text-red-500'>*</span>
                    )}
                  </Label>
                  {isFinancialLocked ? (
                    <Input
                      value={
                        assetDetail?.account_depreciation_expense_detail
                          ?.name || formData.account_depreciation_expense_asset
                      }
                      disabled
                      className='mt-1.5 bg-stone-50 border-stone-200 text-stone-900 font-medium h-10'
                    />
                  ) : (
                    <CoaDropdown
                      value={
                        Number(formData.account_depreciation_expense_asset) ||
                        null
                      }
                      onChange={id =>
                        handleInputChange(
                          'account_depreciation_expense_asset',
                          String(id || ''),
                        )
                      }
                      disabled={isPending}
                      accountTypeId='EXPENSE'
                    />
                  )}
                  {errors.account_depreciation_expense_asset && (
                    <p className='text-sm text-red-600 dark:text-red-400 mt-1'>
                      {errors.account_depreciation_expense_asset}
                    </p>
                  )}
                </div>

                <div>
                  <Label className='text-stone-700 dark:text-stone-300'>
                    {t('accumulated_depreciation_account')}{' '}
                    {isFinancialLocked ? (
                      renderLockedIcon()
                    ) : (
                      <span className='text-red-500'>*</span>
                    )}
                  </Label>
                  {isFinancialLocked ? (
                    <Input
                      value={
                        assetDetail?.account_accumulated_depreciation_detail
                          ?.name ||
                        formData.account_accumulated_depreciation_asset
                      }
                      disabled
                      className='mt-1.5 bg-stone-50 border-stone-200 text-stone-900 font-medium h-10'
                    />
                  ) : (
                    <CoaDropdown
                      value={
                        Number(
                          formData.account_accumulated_depreciation_asset,
                        ) || null
                      }
                      onChange={id =>
                        handleInputChange(
                          'account_accumulated_depreciation_asset',
                          String(id || ''),
                        )
                      }
                      disabled={isPending}
                      accountTypeId='ACCUMULATED_DEPRECIATION'
                    />
                  )}
                  {errors.account_accumulated_depreciation_asset && (
                    <p className='text-sm text-red-600 dark:text-red-400 mt-1'>
                      {errors.account_accumulated_depreciation_asset}
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
          <Button
            variant='outline'
            onClick={handleClose}
            disabled={isPending}
            className='text-stone-700 dark:text-stone-300'
          >
            {t('cancel')}
          </Button>

          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className='kop-btn kop-btn-primary'
          >
            {isPending ? t('saving') : t('save')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FormModal;
