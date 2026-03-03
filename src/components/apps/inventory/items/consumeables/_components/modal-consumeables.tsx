import { Dialog, Transition } from '@headlessui/react';
import axios from 'axios';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllCurrencyByDropdown } from '@/hooks/general_system/currency/useGetAllCurrencyByDropdown';
import { useGetAllTaxByDropdown } from '@/hooks/general_system/tax/useGetAllTaxByDropdown';
import { useCreateItem } from '@/hooks/inventory/items/item/useCreateItem';
import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';
import { useUpdateItem } from '@/hooks/inventory/items/item/useUpdateItem';
import { useGetAllUnitByDropdown } from '@/hooks/inventory/master_data/unit/useGetAllUnitByDropdown';

import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import {
  ItemCreatePayload,
  itemInitialState,
  ItemProperty,
  itemStatusOptions,
  ItemUpdatePayload,
} from '@/helpers/utils/inventory/item/item';

interface IModalConsumablesProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}

interface CurrencyOption {
  code: string;
  name: string;
}

interface TaxOption {
  pkid: string;
  name: string;
  code?: string;
  rate?: number;
}

interface UnitOption {
  id: number;
  name: string;
  code: string;
}

const ModalConsumables = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalConsumablesProps) => {
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const { t } = getTranslation();
  const { data: currencyOptions, isLoading: isCurrencyLoading } =
    useGetAllCurrencyByDropdown();
  const { data: taxOptions, isLoading: isTaxLoading } =
    useGetAllTaxByDropdown();
  const { data: unitOptions, isLoading: isUnitLoading } =
    useGetAllUnitByDropdown();
  const { mutateAsync: createItem } = useCreateItem();
  const { mutateAsync: updateItem } = useUpdateItem();

  const updatedInitialState = {
    ...itemInitialState,
    item_category_pkid: 7,
  };
  const [form, setForm] = useState<ItemProperty>(updatedInitialState);
  const [emptyField, setEmptyField] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(false);
  const {
    data: itemDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetItemByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (itemDetail && modalEdit) {
      setForm(itemDetail);
    }
  }, [itemDetail, modalEdit]);

  useEffect(() => {
    if (modalEdit && itemDetail) {
      setForm({
        ...itemDetail,
        weight: itemDetail.weight
          ? parseFloat(itemDetail.weight.toString())
          : null,
        dimensions: itemDetail.dimensions ? Number(itemDetail.dimensions) : 0,
        purchase_price: itemDetail.purchase_price
          ? parseFloat(itemDetail.purchase_price.toString())
          : null,
        selling_price: itemDetail.selling_price
          ? parseFloat(itemDetail.selling_price.toString())
          : null,
      });
    }
  }, [modalEdit, itemDetail]);

  const handleClose = () => {
    if (modal) {
      setModal(false);
    }
    if (modalEdit) {
      setModalEdit(false);
    }
    setEmptyField([]); // Reset emptyField on close
  };

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
  ) => {
    if (
      (name === 'selling_price' ||
        name === 'purchase_price' ||
        name === 'weight') &&
      typeof value === 'string'
    ) {
      const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
      value = parsedValue;
    }
    setForm({ ...form, [name]: value });
  };

  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(updatedInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(updatedInitialState);
      setEmptyField([]);
    } else {
      const confirmed = window.confirm('Are you sure you want to discard?');
      if (confirmed) {
          try {
            if (modalEdit) {
              setModalEdit(false);
            }
            if (modal) {
              setModal(false);
            }
            setForm(updatedInitialState);
            setEmptyField([]);
          } catch {
            toast.error('Something went wrong');
          }
        }
    }
  };

  const mandatoryValidation = () => {
    const requiredField = ['code', 'name', 'currency_code', 'unit_pkid'];
    const missingFields = requiredField.filter(
      field => !form[field as keyof ItemProperty],
    );

    if (missingFields.length > 0) {
      setEmptyField(missingFields);
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      toast.error('Please fill all mandatory fields');
      return;
    }

    const handleCreate = async (formData: ItemProperty) => {
      const payload: ItemCreatePayload = {
        code: formData.code,
        item_category_id: 7,
        unit_id: formData.unit_pkid ? Number(formData.unit_pkid) : null,
        tax_id: formData.tax_pkid ? Number(formData.tax_pkid) : null,
        currency_code: formData.currency_code,
        name: formData.name,
        purchase_price: Number(formData.purchase_price) || 0,
        selling_price: Number(formData.selling_price) || 0,
        description: formData.description || '',
        status: formData.status ?? true,
        sku: formData.sku || '',
        barcode: formData.barcode || '',
        weight: Number(formData.weight) || 0,
        dimensions: Number(formData.dimensions) || 0,
      };
      await createItem(payload);
    };

    const handleUpdate = async (formData: ItemProperty) => {
      const payload: ItemUpdatePayload = {
        code: formData.code,
        item_category_id: 7,
        unit_id: formData.unit_pkid ? Number(formData.unit_pkid) : null,
        tax_id: formData.tax_pkid ? Number(formData.tax_pkid) : null,
        currency_code: formData.currency_code,
        name: formData.name,
        purchase_price: Number(formData.purchase_price) || 0,
        selling_price: Number(formData.selling_price) || 0,
        description: formData.description || '',
        status: formData.status ?? true,
        sku: formData.sku || '',
        barcode: formData.barcode || '',
        weight: Number(formData.weight) || 0,
        dimensions: Number(formData.dimensions) || 0,
      };
      await updateItem({ pkid: pkid as string | number, data: payload });
    };

    const confirmed = window.confirm('Are you sure you want to save?');
      if (confirmed) {
        try {
          if (modalEdit) {
            await handleUpdate(form);
          } else {
            await handleCreate(form);
          }
          toast.success('Data has been saved!');
          handleClose();
          setForm(updatedInitialState);
          setEmptyField([]);
          refetch();
        } catch (error) {
          if (axios.isAxiosError(error)) {
            if (error.response) {
              toast.error('Error');
            } else if (error.request) {
              toast.error('Failed to save data: No response received from server');
            } else {
              toast.error('Error');
            }
          } else {
            toast.error('Failed to save data:');
          }
        }
      }
  };

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {modalEdit ? 'Edit Consumables' : 'New Consumables'}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='space-y-5'>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='itemCode'>
                        {t('form_in_item_item_code')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='itemCode'
                        name='itemCode'
                        type='text'
                        placeholder='Enter item code...'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'code')}
                        value={form.code || ''}
                        style={{
                          borderColor: emptyField.includes('code') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='itemName'>
                        {t('form_in_item_item_name')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='itemName'
                        name='itemName'
                        type='text'
                        placeholder='Enter item name...'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'name')}
                        value={form.name || ''}
                        style={{
                          borderColor: emptyField.includes('name') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='purchasePrice'>
                        {t('form_in_item_purchase_price')}{' '}
                      </label>
                      <PriceInput
                        currencyCode={form.currency_code ?? 'IDR'}
                        placeholder='Purchase Price'
                        value={form.purchase_price?.toString() ?? ''}
                        isDisabled={false}
                        isError={emptyField.includes('purchase_price')}
                        onChange={e =>
                          handleOnChange(e.target.value, 'purchase_price')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='sellingPrice'>
                        {t('form_in_item_selling_price')}{' '}
                      </label>
                      <PriceInput
                        currencyCode={form.currency_code ?? 'IDR'}
                        placeholder='Selling Price'
                        value={form.selling_price?.toString() ?? ''}
                        isDisabled={false}
                        isError={emptyField.includes('selling_price')}
                        onChange={e =>
                          handleOnChange(e.target.value, 'selling_price')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='currency'>
                        {t('form_in_item_currency')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='currency'
                        name='currency'
                        options={currencyOptions?.map(
                          (option: CurrencyOption) => ({
                            value: option.code,
                            label: `${option.name} (${option.code})`,
                          }),
                        )}
                        placeholder='Select currency'
                        className='basic-single'
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'currency_code',
                          )
                        }
                        value={
                          form.currency_code
                            ? {
                                value: form.currency_code,
                                label: (function () {
                                  const option = currencyOptions?.find(
                                    (o: CurrencyOption) =>
                                      o.code === form.currency_code,
                                  );
                                  return option
                                    ? `${option.name} (${option.code})`
                                    : form.currency_code || '';
                                })(),
                              }
                            : null
                        }
                        isLoading={isCurrencyLoading}
                        styles={{
                          control: base => ({
                            ...base,
                            borderColor:
                              !modalEdit && emptyField.includes('currency_code')
                                ? 'red'
                                : '',
                          }),
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='taxType'>
                        {t('form_in_item_tax_type')}
                      </label>
                      <Select
                        id='taxType'
                        name='taxType'
                        options={[
                          { value: '', label: t('none') },
                          ...(taxOptions
                            ? taxOptions.map((option: TaxOption) => ({
                                value: option.pkid,
                                label: option.name,
                              }))
                            : []),
                        ]}
                        placeholder='Select tax type'
                        className='basic-single'
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'tax_pkid',
                          )
                        }
                        value={
                          form.tax_pkid
                            ? {
                                value: form.tax_pkid,
                                label:
                                  taxOptions?.find(
                                    (option: TaxOption) =>
                                      String(option.pkid) ===
                                      String(form.tax_pkid),
                                  )?.name || t('none'),
                              }
                            : { value: '', label: t('none') }
                        }
                        isLoading={isTaxLoading}
                      />
                    </div>
                    <div>
                      <label htmlFor='status'>{t('form_in_item_status')}</label>
                      <Select
                        id='status'
                        name='status'
                        placeholder='Choose item status'
                        className='basic-single'
                        options={itemStatusOptions}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPlacement='top'
                        isDisabled={!modalEdit}
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999, // Set a high z-index value
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('status')
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(selectedOption?.value || '', 'status')
                        }
                        value={
                          form.status !== undefined && form.status !== null
                            ? {
                                value: Number(form.status),
                                label:
                                  itemStatusOptions.find(
                                    (item: { value: number }) =>
                                      item.value === Number(form.status),
                                  )?.label ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label htmlFor='unit'>
                        {t('form_in_item_unit')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='unit'
                        name='unit'
                        options={unitOptions?.map((option: UnitOption) => ({
                          value: option.id,
                          label: `${option.name} (${option.code})`,
                        }))}
                        placeholder='Select unit'
                        className='basic-single'
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'unit_pkid',
                          )
                        }
                        value={
                          form.unit_pkid
                            ? {
                                value: form.unit_pkid,
                                label: (function () {
                                  const option = unitOptions?.find(
                                    (o: UnitOption) =>
                                      Number(o.id) === Number(form.unit_pkid),
                                  );
                                  return option
                                    ? `${option.name} (${option.code})`
                                    : '';
                                })(),
                              }
                            : null
                        }
                        isLoading={isUnitLoading}
                        styles={{
                          control: base => ({
                            ...base,
                            borderColor:
                              !modalEdit && emptyField.includes('unit_pkid')
                                ? 'red'
                                : '',
                          }),
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='sku'>{t('form_in_item_sku')}</label>
                      <input
                        id='sku'
                        name='sku'
                        type='text'
                        placeholder='Enter SKU...'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'sku')}
                        value={form.sku || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='barcode'>
                        {t('form_in_item_barcode')}
                      </label>
                      <input
                        id='barcode'
                        name='barcode'
                        type='text'
                        placeholder='Enter barcode...'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'barcode')
                        }
                        value={form.barcode || ''}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='weight'>{t('form_in_item_weight')}</label>
                      <QuantityInput
                        quantityUnit={
                          unitOptions?.find(
                            (option: UnitOption) =>
                              Number(option.id) === Number(form.unit_pkid),
                          )?.code || ''
                        }
                        isDisabled={false}
                        placeholder='Weight'
                        value={form.weight?.toString() ?? ''}
                        onChange={e => handleOnChange(e.target.value, 'weight')}
                      />
                    </div>
                    <div>
                      <label htmlFor='dimensions'>
                        {t('form_in_item_dimension')}
                      </label>
                      <input
                        id='dimensions'
                        name='dimensions'
                        type='text'
                        placeholder='Enter dimensions...'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'dimensions')
                        }
                        value={form.dimensions || ''}
                      />
                    </div>
                  </div>
                  <div className='pt-4'>
                    <label htmlFor='description'>
                      {t('form_in_item_description')}
                    </label>
                    <textarea
                      id='description'
                      name='description'
                      // type='text'
                      placeholder='Enter description...'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                      value={form.description || ''}
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                  >
                    Save
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalConsumables;
