'use client';

import { Plus, Trash } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type {
  CreateCurrencyRequest,
  Currency,
} from '@/hooks/general_ledger/new/currency/types';
import { useBulkCreateCurrencies } from '@/hooks/general_ledger/new/currency/useBulkCreateCurrencies';
import { useCreateCurrency } from '@/hooks/general_ledger/new/currency/useCreateCurrency';
import { useUpdateCurrency } from '@/hooks/general_ledger/new/currency/useUpdateCurrency';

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
import { Label } from '@/components/ui/label';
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

interface CurrencyFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataToEdit?: Currency | null;
  initialTab?: 'single' | 'bulk';
}

const initialFormState: CreateCurrencyRequest & { is_active: boolean } = {
  code: '',
  name: '',
  symbol: '',
  decimal_places: 0,
  is_base_currency: false,
  is_active: true,
  default_ar_account_id: null,
  default_ap_account_id: null,
  default_adv_sales_account_id: null,
  default_adv_purchase_account_id: null,
  default_sales_disc_account_id: null,
  default_realized_gl_account_id: null,
  default_unrealized_gl_account_id: null,
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CurrencyFormModal: React.FC<CurrencyFormModalProps> = ({
  open,
  onOpenChange,
  dataToEdit,
  initialTab = 'single',
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'single' | 'bulk'>(initialTab);
  const [formData, setFormData] = useState<
    CreateCurrencyRequest & { is_active: boolean }
  >(initialFormState);
  const [bulkData, setBulkData] = useState<
    (CreateCurrencyRequest & { is_active: boolean })[]
  >([{ ...initialFormState }]);

  const { mutate: create, isPending: isCreating } = useCreateCurrency();
  const { mutate: update, isPending: isUpdating } = useUpdateCurrency();
  const { mutate: bulkCreate, isPending: isBulkCreating } =
    useBulkCreateCurrencies();

  useEffect(() => {
    if (open) {
      if (dataToEdit) {
        setFormData({
          code: dataToEdit.code || '',
          name: dataToEdit.name || '',
          symbol: dataToEdit.symbol || '',
          decimal_places: dataToEdit.decimal_places || 0,
          is_base_currency: dataToEdit.is_base_currency || false,
          is_active:
            dataToEdit.is_active !== undefined ? dataToEdit.is_active : true,
          default_ar_account_id: dataToEdit.default_ar_account_id || null,
          default_ap_account_id: dataToEdit.default_ap_account_id || null,
          default_adv_sales_account_id:
            dataToEdit.default_adv_sales_account_id || null,
          default_adv_purchase_account_id:
            dataToEdit.default_adv_purchase_account_id || null,
          default_sales_disc_account_id:
            dataToEdit.default_sales_disc_account_id || null,
          default_realized_gl_account_id:
            dataToEdit.default_realized_gl_account_id || null,
          default_unrealized_gl_account_id:
            dataToEdit.default_unrealized_gl_account_id || null,
        });
        setActiveTab('single');
      } else {
        setFormData({ ...initialFormState });
        setBulkData([{ ...initialFormState }]);
        setActiveTab(initialTab);
      }
    }
  }, [open, dataToEdit, initialTab]);

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.name || !formData.symbol) {
      toast.error(t('code_name_and_symbol_required'));
      return;
    }

    if (dataToEdit) {
      // Separate is_active if it's not part of the standard update request but here we assume it is part of UpdateCurrencyRequest properties
      // Checking types: UpdateCurrencyRequest has is_active?: boolean. So we can pass it directly.
      update(
        {
          id: dataToEdit.id,
          data: formData,
        },
        {
          onSuccess: () => {
            toast.success(t('currency_updated_successfully'));
            onOpenChange(false);
          },
          onError: () => {
            toast.error(t('failed_to_update_currency'));
          },
        },
      );
    } else {
      // For creation, we exclude is_active if it's not in CreateCurrencyRequest

      const { is_active: _is_active, ...createPayload } = formData;
      create(createPayload, {
        onSuccess: () => {
          toast.success(t('currency_created_successfully'));
          onOpenChange(false);
        },
        onError: () => {
          toast.error(t('failed_to_create_currency'));
        },
      });
    }
  };

  const handleBulkSubmit = () => {
    const validRows = bulkData.filter(d => d.code && d.name && d.symbol);
    if (validRows.length === 0) {
      toast.error(t('please_add_at_least_one_item'));
      return;
    }

    // Prepare payload by removing is_active if needed
    const payloadItems = validRows.map(row => {
      const { is_active: _is_active, ...rest } = row;
      return rest;
    });

    bulkCreate(
      { items: payloadItems },
      {
        onSuccess: () => {
          toast.success(
            t('currencies_bulk_created_successfully', {
              count: validRows.length,
            }),
          );
          onOpenChange(false);
        },
        onError: () => {
          toast.error(t('failed_to_bulk_create_currency'));
        },
      },
    );
  };

  const addBulkRow = () => {
    setBulkData([...bulkData, { ...initialFormState }]);
  };

  const removeBulkRow = (index: number) => {
    if (bulkData.length > 1) {
      setBulkData(bulkData.filter((_, i) => i !== index));
    }
  };

  const updateBulkRow = (
    index: number,
    field: keyof (CreateCurrencyRequest & { is_active: boolean }),
    value: string | number | boolean | null,
  ) => {
    const newData = [...bulkData];
    newData[index] = { ...newData[index], [field]: value };
    setBulkData(newData);
  };

  const isEditorLoading = isCreating || isUpdating || isBulkCreating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`overflow-hidden bg-white p-6 dark:bg-stone-950 ${
          activeTab === 'bulk' ? 'max-w-5xl' : 'max-w-md'
        }`}
      >
        <DialogHeader>
          <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
            {dataToEdit
              ? t('edit_currency')
              : activeTab === 'bulk'
                ? t('bulk_create_currency')
                : t('create_currency')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {dataToEdit
              ? t('update_currency_details')
              : t('add_new_currencies')}
          </DialogDescription>
        </DialogHeader>

        {!dataToEdit && (
          <div className='flex w-full rounded-lg bg-stone-100 p-1 dark:bg-stone-900'>
            <button
              type='button'
              onClick={() => setActiveTab('single')}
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
              onClick={() => setActiveTab('bulk')}
              className={`flex-1 rounded-md py-1 text-sm font-medium transition-all ${
                activeTab === 'bulk'
                  ? 'bg-white text-stone-900 shadow-sm dark:bg-stone-800 dark:text-stone-100'
                  : 'text-stone-500 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-200'
              }`}
            >
              {t('bulk_entry')}
            </button>
          </div>
        )}

        <div className='space-y-4'>
          {activeTab === 'single' ? (
            <form
              id='single-form'
              onSubmit={handleSingleSubmit}
              className='space-y-4'
            >
              <div className='space-y-2'>
                <Label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
                  {t('code')} <span className='text-red-500'>*</span>
                </Label>
                <Input
                  placeholder='e.g., USD'
                  maxLength={3}
                  value={formData.code || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({
                      ...formData,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  disabled={isEditorLoading}
                  className='border-stone-200 bg-transparent text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                />
              </div>

              <div className='space-y-2'>
                <Label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
                  {t('name')} <span className='text-red-500'>*</span>
                </Label>
                <Input
                  placeholder='e.g., US Dollar'
                  value={formData.name || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  disabled={isEditorLoading}
                  className='border-stone-200 bg-transparent text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                />
              </div>

              <div className='space-y-2'>
                <Label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
                  {t('symbol')} <span className='text-red-500'>*</span>
                </Label>
                <Input
                  placeholder='e.g., $'
                  maxLength={10}
                  value={formData.symbol || ''}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({ ...formData, symbol: e.target.value })
                  }
                  disabled={isEditorLoading}
                  className='border-stone-200 bg-transparent text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                />
              </div>

              <div className='space-y-2'>
                <Label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
                  {t('decimal_places')}
                </Label>
                <Input
                  type='number'
                  placeholder='0'
                  min={0}
                  max={6}
                  value={formData.decimal_places || 0}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setFormData({
                      ...formData,
                      decimal_places: parseInt(e.target.value) || 0,
                    })
                  }
                  disabled={isEditorLoading}
                  className='border-stone-200 bg-transparent text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                />
              </div>

              <div className='space-y-2'>
                <Label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
                  {t('is_base_currency')}
                </Label>
                <Select
                  value={formData.is_base_currency ? 'true' : 'false'}
                  onValueChange={value =>
                    setFormData({
                      ...formData,
                      is_base_currency: value === 'true',
                    })
                  }
                  disabled={isEditorLoading}
                >
                  <SelectTrigger className='border-stone-200 bg-transparent text-stone-900 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='false'>{t('no')}</SelectItem>
                    <SelectItem value='true'>{t('yes')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Label className='text-sm font-medium leading-none text-stone-700 dark:text-stone-300'>
                  {t('is_active')}
                </Label>
                <Select
                  value={String(formData.is_active)}
                  onValueChange={val =>
                    setFormData({ ...formData, is_active: val === 'true' })
                  }
                  disabled={isEditorLoading}
                >
                  <SelectTrigger className='border-stone-200 bg-transparent text-stone-900 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='true'>{t('active')}</SelectItem>
                    <SelectItem value='false'>{t('inactive')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </form>
          ) : (
            <div className='flex flex-col space-y-3'>
              {/* Header Row */}
              <div className='hidden text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400 md:grid md:grid-cols-12 md:gap-3'>
                <div className='md:col-span-2'>{t('code')} *</div>
                <div className='md:col-span-3'>{t('name')} *</div>
                <div className='md:col-span-2'>{t('symbol')} *</div>
                <div className='md:col-span-2'>{t('decimal_places')}</div>
                <div className='md:col-span-2'>{t('is_base_currency')}</div>
                <div className='md:col-span-1 border-stone-200 dark:border-stone-800' />
              </div>

              <div className='max-h-[50vh] space-y-2 overflow-y-auto'>
                {bulkData.map((row, index) => (
                  <div
                    key={index}
                    className='flex items-start gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 dark:border-stone-800 dark:bg-stone-900/50'
                  >
                    <div className='grid flex-1 gap-4 md:grid-cols-11'>
                      {/* Code */}
                      <div className='space-y-1 md:col-span-2'>
                        <Input
                          maxLength={3}
                          value={row.code || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateBulkRow(
                              index,
                              'code',
                              e.target.value.toUpperCase(),
                            )
                          }
                          placeholder='USD'
                          disabled={isEditorLoading}
                          className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
                        />
                      </div>
                      {/* Name */}
                      <div className='space-y-1 md:col-span-3'>
                        <Input
                          value={row.name || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateBulkRow(index, 'name', e.target.value)
                          }
                          placeholder='US Dollar'
                          disabled={isEditorLoading}
                          className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
                        />
                      </div>
                      {/* Symbol */}
                      <div className='space-y-1 md:col-span-2'>
                        <Input
                          maxLength={10}
                          value={row.symbol || ''}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateBulkRow(index, 'symbol', e.target.value)
                          }
                          placeholder='$'
                          disabled={isEditorLoading}
                          className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
                        />
                      </div>
                      {/* Decimal Places */}
                      <div className='space-y-1 md:col-span-2'>
                        <Input
                          type='number'
                          min={0}
                          max={6}
                          value={row.decimal_places || 0}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            updateBulkRow(
                              index,
                              'decimal_places',
                              parseInt(e.target.value) || 0,
                            )
                          }
                          placeholder='0'
                          disabled={isEditorLoading}
                          className='h-8 border-stone-200 bg-white text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
                        />
                      </div>
                      {/* Is Base */}
                      <div className='space-y-1 md:col-span-2'>
                        <Select
                          value={String(row.is_base_currency || false)}
                          onValueChange={val =>
                            updateBulkRow(
                              index,
                              'is_base_currency',
                              val === 'true',
                            )
                          }
                          disabled={isEditorLoading}
                        >
                          <SelectTrigger className='h-8 border-stone-200 bg-white text-stone-900 focus:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:focus:ring-orange-600'>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value='false'>{t('no')}</SelectItem>
                            <SelectItem value='true'>{t('yes')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {bulkData.length > 1 && (
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        onClick={() => removeBulkRow(index)}
                        disabled={isEditorLoading}
                        className='h-8 w-8 text-stone-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
                      >
                        <Trash className='h-4 w-4' />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={addBulkRow}
                disabled={isEditorLoading}
                className='h-10 w-full border-dashed border-stone-300 text-stone-500 transition-all hover:border-orange-500/50 hover:bg-orange-50/30 hover:text-orange-600 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-orange-900/10'
              >
                <Plus className='mr-2 h-4 w-4' />
                {t('add_another_row')}
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isEditorLoading}
          >
            {t('cancel')}
          </Button>
          <Button
            type='submit'
            form={activeTab === 'single' ? 'single-form' : undefined}
            onClick={activeTab === 'bulk' ? handleBulkSubmit : undefined}
            disabled={isEditorLoading}
            className='bg-orange-600 text-white hover:bg-orange-700'
          >
            {isEditorLoading
              ? t('saving')
              : dataToEdit
                ? t('update')
                : activeTab === 'bulk'
                  ? `${t('create')} ${bulkData.filter(d => d.code && d.name && d.symbol).length > 0 ? bulkData.filter(d => d.code && d.name && d.symbol).length : ''} ${t('items')}`
                  : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CurrencyFormModal;
