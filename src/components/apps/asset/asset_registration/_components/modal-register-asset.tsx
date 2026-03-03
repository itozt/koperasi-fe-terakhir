import { Dialog, Tab, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAllAssetCategory } from '@/hooks/fixed_asset/asset_category/useGetAllAssetCategory';
import { useCreateAsset } from '@/hooks/fixed_asset/asset_registration/useCreateAsset';
import { useGetAssetByPkid } from '@/hooks/fixed_asset/asset_registration/useGetAssetByPkid';
import { useUpdateAsset } from '@/hooks/fixed_asset/asset_registration/useUpdateAsset';
import { useGetFiscalTypeForDropdown } from '@/hooks/fixed_asset/fiscal_type/useGetFiscalTypeForDropdown';
import { useGetAssetGroupForDropdown } from '@/hooks/fixed_asset/group/useGetAssetGroupForDropdown';
import { useGetAssetNumberGroupForDropdown } from '@/hooks/fixed_asset/number_group/useGetAssetNumberGroupForDropdown';

import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { IRootState } from '@/store';

import {
  AssetApiPayload,
  AssetDetail,
  assetRegistrationInitialState,
} from '@/helpers/utils/fixed_asset/asset_registration';

interface IModalRegisterAssetProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

interface DropdownItem {
  pkid?: number;
  id?: number | string;
  name?: string;
}

const typeOptions = [
  { value: 'Berwujud', label: 'Berwujud' },
  { value: 'Tidak Berwujud', label: 'Tidak Berwujud' },
];

const ModalRegisterAsset = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterAssetProps) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { data: listCategory } = useGetAllAssetCategory();
  const { data: listFiscalType } = useGetFiscalTypeForDropdown();
  const { data: listGroup } = useGetAssetGroupForDropdown();
  const { data: listNumberGroup } = useGetAssetNumberGroupForDropdown();

  const { mutateAsync: createAsset } = useCreateAsset();
  const { mutateAsync: updateAsset } = useUpdateAsset();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  // Separate States for Create and Update
  const [createForm, setCreateForm] = useState(assetRegistrationInitialState);
  const [updateForm, setUpdateForm] = useState(assetRegistrationInitialState);

  const [createEmptyField, setCreateEmptyField] = useState([] as string[]);
  const [updateEmptyField, setUpdateEmptyField] = useState([] as string[]);

  const [createTotalPrice, setCreateTotalPrice] = useState(0);
  const [updateTotalPrice, setUpdateTotalPrice] = useState(0);

  const [enabled, setEnabled] = useState(false);

  const {
    data: assetDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetAssetByPkid(pkid, enabled);

  // Mapping Backend to Frontend
  const mapBackendToFrontend = (data: AssetDetail) => {
    return {
      ...assetRegistrationInitialState,
      pkid: data.id,
      name: data.name,
      type_of_asset: data.type_of_asset,
      price: data.price,
      purchase_date: data.purchase_date ? new Date(data.purchase_date) : null,
      quantity: data.quantity,
      total_price: data.total_price,
      book_value: data.book_value,
      residual_value: data.residual_value,
      address: data.address,
      department: data.department,
      description: data.description,
      monthly_depreciation_tax: data.monthly_depreciation_tax,
      actual_hours_per_day: data.actual_hours_per_day,
      actual_days_per_week: data.actual_days_per_week,
      status: data.status,
      supplier: data.supplier,
      start_depreciation_date: data.start_depreciation_date
        ? new Date(data.start_depreciation_date)
        : null,
      account_of_asset: String(data.account_of_asset),
      account_modal_asset: String(data.account_modal_asset),
      account_depreciation_expense_asset: String(
        data.account_depreciation_expense_asset,
      ),
      account_accumulated_depreciation_asset: String(
        data.account_accumulated_depreciation_asset,
      ),
      category_pkid: data.category_id,
      fiscal_type_pkid: data.fiscal_type_id,
      group_pkid: data.group_id,
      number_group_pkid: data.number_group_id,
      is_machine:
        data.actual_hours_per_day > 0 || data.actual_days_per_week > 0,
    };
  };

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (assetDetail && modalEdit) {
      setUpdateForm(mapBackendToFrontend(assetDetail));
    }
  }, [assetDetail, modalEdit]);

  const validateCreate = () => {
    const temp = { ...createForm };
    const requiredField = [] as string[];
    const excludeItemField = [
      'monthly_depreciation_tax',
      'actual_hours_per_day',
      'actual_days_per_week',
      'total_price',
      'status',
      'tenant_id',
      'usage_account_pkid',
      'pkid',
      'book_value',
      'created_by',
      'created_date',
      'created_host',
      'updated_by',
      'updated_date',
      'updated_host',
      'is_deleted',
      'deleted_by',
      'deleted_date',
      'deleted_host',
    ];

    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );

    if (temp.is_machine) {
      requiredData.push('actual_hours_per_day');
      requiredData.push('actual_days_per_week');
    }

    requiredData.forEach(field => {
      const val = temp[field as keyof typeof temp];
      if (val === null || val === '' || val === undefined) {
        requiredField.push(field);
      }
    });

    if (requiredField.length > 0) {
      setCreateEmptyField(requiredField);
      return false;
    }
    return true;
  };

  const validateUpdate = () => {
    const temp = { ...updateForm };
    const requiredField = [] as string[];
    const excludeItemField = [
      'monthly_depreciation_tax',
      'actual_hours_per_day',
      'actual_days_per_week',
      'total_price',
      'status',
      'tenant_id',
      'usage_account_pkid',
      'book_value',
      'created_by',
      'created_date',
      'created_host',
      'updated_by',
      'updated_date',
      'updated_host',
      'is_deleted',
      'deleted_by',
      'deleted_date',
      'deleted_host',
    ];

    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );

    if (temp.is_machine) {
      requiredData.push('actual_hours_per_day');
      requiredData.push('actual_days_per_week');
    }

    requiredData.forEach(field => {
      const val = temp[field as keyof typeof temp];
      if (val === null || val === '' || val === undefined) {
        requiredField.push(field);
      }
    });

    if (requiredField.length > 0) {
      setUpdateEmptyField(requiredField);
      return false;
    }
    return true;
  };

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
  ) => {
    if (name.includes('date') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      value = `${year}-${month}-${day}`;
    } else if (
      name === 'price' ||
      name === 'quantity' ||
      name === 'residual_value'
    ) {
      const parsedValue = String(value || '').replace(/[^0-9]/g, '');
      value = parsedValue;
    }

    if (modal) {
      setCreateForm({ ...createForm, [name]: value });
    } else if (modalEdit) {
      setUpdateForm({ ...updateForm, [name]: value });
    }
  };

  // Create Total Price Calculation
  useEffect(() => {
    const calculateTotalPrice = () => {
      if (createForm.quantity && createForm.price) {
        const totalPrice =
          Number(createForm.quantity) * Number(createForm.price);
        setCreateTotalPrice(totalPrice);
        setCreateForm(prev => ({ ...prev, total_price: totalPrice }));
      } else {
        setCreateTotalPrice(0);
        setCreateForm(prev => ({ ...prev, total_price: 0 }));
      }
    };
    if (modal) calculateTotalPrice();
  }, [createForm.quantity, createForm.price, modal]);

  // Update Total Price Calculation
  useEffect(() => {
    const calculateTotalPrice = () => {
      if (updateForm.quantity && updateForm.price) {
        const totalPrice =
          Number(updateForm.quantity) * Number(updateForm.price);
        setUpdateTotalPrice(totalPrice);
        setUpdateForm(prev => ({ ...prev, total_price: totalPrice }));
      } else {
        setUpdateTotalPrice(0);
        setUpdateForm(prev => ({ ...prev, total_price: 0 }));
      }
    };
    if (modalEdit) calculateTotalPrice();
  }, [updateForm.quantity, updateForm.price, modalEdit]);

  const handleCancel = () => {
    const activeForm = modal ? createForm : updateForm;
    const initialState = assetRegistrationInitialState;

    if (JSON.stringify(activeForm) === JSON.stringify(initialState)) {
      handleClose();
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'Your data will not be saved!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Discard it!',
        cancelButtonText: 'No, cancel!',
      }).then(async result => {
        if (result.isConfirmed) {
          handleClose();
        }
      });
    }
  };

  const handleCreate = async () => {
    const isValid = validateCreate();
    if (!isValid) {
      await Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
    });

    if (isConfirmed) {
      try {
        const tempForm = { ...createForm };

        const {
          category_pkid,
          fiscal_type_pkid,
          group_pkid,
          number_group_pkid,
          price,
          total_price,
          residual_value,
          book_value,
          monthly_depreciation_tax,
          account_of_asset,
          account_modal_asset,
          account_depreciation_expense_asset,
          account_accumulated_depreciation_asset,
          ...rest
        } = tempForm;

        const payload: AssetApiPayload = {
          ...rest,
          price: Number(price),
          quantity: Number(tempForm.quantity),
          total_price: Number(total_price),
          residual_value: Number(residual_value),
          book_value: book_value ? Number(book_value) : 0,
          monthly_depreciation_tax: monthly_depreciation_tax
            ? Number(monthly_depreciation_tax)
            : 0,
          actual_hours_per_day: Number(tempForm.actual_hours_per_day),
          actual_days_per_week: Number(tempForm.actual_days_per_week),
          category_id: Number(category_pkid),
          fiscal_type_id: Number(fiscal_type_pkid),
          group_id: Number(group_pkid),
          number_group_id: Number(number_group_pkid),
          account_of_asset: account_of_asset ? Number(account_of_asset) : 0,
          account_modal_asset: account_modal_asset
            ? Number(account_modal_asset)
            : 0,
          account_depreciation_expense_asset: account_depreciation_expense_asset
            ? Number(account_depreciation_expense_asset)
            : 0,
          account_accumulated_depreciation_asset:
            account_accumulated_depreciation_asset
              ? Number(account_accumulated_depreciation_asset)
              : 0,
        };

        await createAsset(payload);
        setModal(false);
        setCreateForm(assetRegistrationInitialState);
        setCreateEmptyField([]);
        Swal.fire('Saved!', 'Your asset has been saved.', 'success');
        refetch();
      } catch {
        Swal.fire('Error!', 'Something went wrong', 'error');
      }
    }
  };

  const handleUpdate = async () => {
    const isValid = validateUpdate();
    if (!isValid) {
      await Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
    });

    if (isConfirmed) {
      try {
        const formAfterDeletion = deleteBaseAttributes({ ...updateForm });
        const {
          category_pkid,
          fiscal_type_pkid,
          group_pkid,
          number_group_pkid,
          price,
          total_price,
          residual_value,
          book_value,
          monthly_depreciation_tax,
          account_of_asset,
          account_modal_asset,
          account_depreciation_expense_asset,
          account_accumulated_depreciation_asset,
          ...rest
        } = formAfterDeletion;

        const payload: AssetApiPayload = {
          ...rest,
          price: Number(price),
          quantity: Number(formAfterDeletion.quantity),
          total_price: Number(total_price),
          residual_value: Number(residual_value),
          book_value: book_value ? Number(book_value) : 0,
          monthly_depreciation_tax: monthly_depreciation_tax
            ? Number(monthly_depreciation_tax)
            : 0,
          actual_hours_per_day: Number(formAfterDeletion.actual_hours_per_day),
          actual_days_per_week: Number(formAfterDeletion.actual_days_per_week),
          category_id: Number(category_pkid),
          fiscal_type_id: Number(fiscal_type_pkid),
          group_id: Number(group_pkid),
          number_group_id: Number(number_group_pkid),
          account_of_asset: account_of_asset ? Number(account_of_asset) : 0,
          account_modal_asset: account_modal_asset
            ? Number(account_modal_asset)
            : 0,
          account_depreciation_expense_asset: account_depreciation_expense_asset
            ? Number(account_depreciation_expense_asset)
            : 0,
          account_accumulated_depreciation_asset:
            account_accumulated_depreciation_asset
              ? Number(account_accumulated_depreciation_asset)
              : 0,
        };

        await updateAsset({ pkid, data: payload });
        setModalEdit(false);
        setUpdateForm(assetRegistrationInitialState);
        setUpdateEmptyField([]);
        Swal.fire('Updated!', 'Your asset has been updated.', 'success');
        refetch();
      } catch {
        Swal.fire('Error!', 'Something went wrong', 'error');
      }
    }
  };

  const handleClose = () => {
    if (modal) {
      setModal(false);
      setCreateForm(assetRegistrationInitialState);
      setCreateEmptyField([]);
    }
    if (modalEdit) {
      setModalEdit(false);
      setUpdateForm(assetRegistrationInitialState);
      setUpdateEmptyField([]);
    }
  };

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={() => {}}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 z-[998] bg-black/50 backdrop-blur-sm' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[999] overflow-y-auto'
          onClick={e => {
            if (e.target === e.currentTarget) {
              handleClose();
            }
          }}
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-visible rounded-lg border-0 p-0 text-font-teks-tebal'>
              <div className='flex items-center justify-between bg-panel px-5 py-3'>
                <h5 className='text-lg font-bold'>
                  {modal ? 'New' : 'Edit'} {t('asset_registration')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <X />
                </button>
              </div>
              <div className='p-5'>
                <Tab.Group>
                  <Tab.List className='border-white-light flex flex-wrap border-b dark:border-[#191e3a]'>
                    <Tab as={Fragment}>
                      {({ selected }) => (
                        <button
                          type='button'
                          className={`${
                            selected
                              ? '!border-white-light text-primary  !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black '
                              : ''
                          } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
                        >
                          Information of Asset
                        </button>
                      )}
                    </Tab>
                    <Tab as={Fragment}>
                      {({ selected }) => (
                        <button
                          type='button'
                          className={`${
                            selected
                              ? '!border-white-light text-primary  !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black '
                              : ''
                          }-mb-[1px] hover:text-primary block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
                        >
                          Purchasing Information
                        </button>
                      )}
                    </Tab>
                    <Tab as={Fragment}>
                      {({ selected }) => (
                        <button
                          type='button'
                          className={`${
                            selected
                              ? '!border-white-light text-primary  !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black '
                              : ''
                          }-mb-[1px] hover:text-primary block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
                        >
                          Account Utilization
                        </button>
                      )}
                    </Tab>
                  </Tab.List>
                  <Tab.Panels className='text-sm'>
                    <Tab.Panel>
                      <div className='active pt-5'>
                        <div className='space-y-5'>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            <div>
                              <label htmlFor='name'>
                                {t('form_fa_asset_registration_name')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <input
                                id='name'
                                name='name'
                                type='text'
                                placeholder='Nama Aset'
                                className={cn(
                                  'form-input',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('name') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                onChange={e =>
                                  handleOnChange(String(e.target.value), 'name')
                                }
                                value={
                                  (modal ? createForm : updateForm).name || ''
                                }
                              />
                            </div>
                            <div>
                              <label htmlFor='department'>
                                {t('form_fa_asset_registration_department')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <input
                                id='department'
                                name='department'
                                type='text'
                                placeholder='Nama Departemen'
                                className={cn(
                                  'form-input',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('department') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                onChange={e =>
                                  handleOnChange(
                                    String(e.target.value),
                                    'department',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .department || ''
                                }
                              />
                            </div>
                          </div>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            <div>
                              <label htmlFor='category_pkid'>
                                {t('form_fa_asset_registration_category_asset')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <Select
                                onValueChange={val =>
                                  handleOnChange(Number(val), 'category_pkid')
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .category_pkid
                                    ? String(
                                        (modal ? createForm : updateForm)
                                          .category_pkid,
                                      )
                                    : undefined
                                }
                              >
                                <SelectTrigger
                                  className={cn(
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('category_pkid') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                >
                                  <SelectValue placeholder='Pilih Kategori Aset' />
                                </SelectTrigger>
                                <SelectContent>
                                  {(Array.isArray(listCategory?.data)
                                    ? listCategory.data
                                    : []
                                  )
                                    ?.filter(
                                      (item: DropdownItem) =>
                                        item.pkid !== undefined ||
                                        item.id !== undefined,
                                    )
                                    .map((item: DropdownItem) => (
                                      <SelectItem
                                        key={String(item.pkid ?? item.id)}
                                        value={String(item.pkid ?? item.id)}
                                      >
                                        {item.name}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label htmlFor='type_of_asset'>
                                {t('form_fa_asset_registration_type_of_asset')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <Select
                                onValueChange={val =>
                                  handleOnChange(val, 'type_of_asset')
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .type_of_asset
                                    ? String(
                                        (modal ? createForm : updateForm)
                                          .type_of_asset,
                                      )
                                    : undefined
                                }
                              >
                                <SelectTrigger
                                  className={cn(
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('type_of_asset') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                >
                                  <SelectValue placeholder='Pilih Tipe Aset' />
                                </SelectTrigger>
                                <SelectContent>
                                  {typeOptions.map((item, index) => (
                                    <SelectItem
                                      key={index}
                                      value={String(item.value)}
                                    >
                                      {item.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            <div>
                              <label htmlFor='group_pkid'>
                                {t('form_fa_asset_registration_group_of_asset')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <Select
                                onValueChange={val =>
                                  handleOnChange(Number(val), 'group_pkid')
                                }
                                value={
                                  (modal ? createForm : updateForm).group_pkid
                                    ? String(
                                        (modal ? createForm : updateForm)
                                          .group_pkid,
                                      )
                                    : undefined
                                }
                              >
                                <SelectTrigger
                                  className={cn(
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('group_pkid') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                >
                                  <SelectValue placeholder='Pilih Kelompok Aset' />
                                </SelectTrigger>
                                <SelectContent>
                                  {listGroup
                                    ?.filter(
                                      (item: DropdownItem) =>
                                        item.pkid !== undefined ||
                                        item.id !== undefined,
                                    )
                                    .map((item: DropdownItem) => (
                                      <SelectItem
                                        key={String(item.pkid ?? item.id)}
                                        value={String(item.pkid ?? item.id)}
                                      >
                                        {item.name}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label htmlFor='number_group_pkid'>
                                {t(
                                  'form_fa_asset_registration_number_group_of_asset',
                                )}
                                <span className='text-red-500'>*</span>
                              </label>
                              <Select
                                onValueChange={val =>
                                  handleOnChange(
                                    Number(val),
                                    'number_group_pkid',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .number_group_pkid
                                    ? String(
                                        (modal ? createForm : updateForm)
                                          .number_group_pkid,
                                      )
                                    : undefined
                                }
                                disabled={
                                  !(modal ? createForm : updateForm).group_pkid
                                }
                              >
                                <SelectTrigger
                                  className={cn(
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('number_group_pkid') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                >
                                  <SelectValue placeholder='Pilih Golongan Kelompok Aset' />
                                </SelectTrigger>
                                <SelectContent>
                                  {!!(modal ? createForm : updateForm)
                                    .group_pkid &&
                                    listNumberGroup
                                      ?.filter(
                                        (item: DropdownItem) =>
                                          item.pkid !== undefined ||
                                          item.id !== undefined,
                                      )
                                      .map((item: DropdownItem) => (
                                        <SelectItem
                                          key={String(item.pkid ?? item.id)}
                                          value={String(item.pkid ?? item.id)}
                                        >
                                          {item.name || ''}
                                        </SelectItem>
                                      ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div>
                            <label className='mt-1 flex cursor-pointer items-center'>
                              <span className='text-white-dark mr-2'>
                                {t('form_fa_asset_registration_is_machine')}
                              </span>
                              <input
                                id='is_machine'
                                type='checkbox'
                                className='form-checkbox'
                                onChange={e =>
                                  handleOnChange(e.target.checked, 'is_machine')
                                }
                                checked={
                                  (modal ? createForm : updateForm)
                                    .is_machine || false
                                }
                              />
                            </label>
                          </div>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            <div>
                              <label htmlFor='actual_hours_per_day'>
                                {t(
                                  'form_fa_asset_registration_actual_hours_per_day',
                                )}
                                {(modal ? createForm : updateForm)
                                  .is_machine && (
                                  <span className='text-red-500'>*</span>
                                )}
                              </label>
                              <input
                                id='actual_hours_per_day'
                                name='actual_hours_per_day'
                                type='text'
                                disabled={
                                  !(modal ? createForm : updateForm).is_machine
                                }
                                className={cn(
                                  'form-input',
                                  !(modal ? createForm : updateForm)
                                    .is_machine && 'cursor-not-allowed',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('actual_hours_per_day') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                placeholder='Waktu penggunaan aset (jam)'
                                onChange={e =>
                                  handleOnChange(
                                    Number(e.target.value),
                                    'actual_hours_per_day',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .actual_hours_per_day || ''
                                }
                              />
                            </div>
                            <div>
                              <label htmlFor='actual_days_per_week'>
                                {t(
                                  'form_fa_asset_registration_actual_days_per_week',
                                )}
                                {(modal ? createForm : updateForm)
                                  .is_machine && (
                                  <span className='text-red-500'>*</span>
                                )}
                              </label>
                              <input
                                id='actual_days_per_week'
                                name='actual_days_per_week'
                                type='text'
                                disabled={
                                  !(modal ? createForm : updateForm).is_machine
                                }
                                className={cn(
                                  'form-input',
                                  !(modal ? createForm : updateForm)
                                    .is_machine && 'cursor-not-allowed',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('actual_days_per_week') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                placeholder='Waktu penggunaan aset (hari)'
                                onChange={e =>
                                  handleOnChange(
                                    Number(e.target.value),
                                    'actual_days_per_week',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .actual_days_per_week || ''
                                }
                              />
                            </div>
                          </div>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            <div>
                              <label htmlFor='fiscal_type_pkid'>
                                {t('form_fa_asset_registration_fiscal_type')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <Select
                                onValueChange={val =>
                                  handleOnChange(
                                    Number(val),
                                    'fiscal_type_pkid',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .fiscal_type_pkid
                                    ? String(
                                        (modal ? createForm : updateForm)
                                          .fiscal_type_pkid,
                                      )
                                    : undefined
                                }
                                disabled={modalEdit}
                              >
                                <SelectTrigger
                                  className={cn(
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('fiscal_type_pkid') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                >
                                  <SelectValue placeholder='Pilih Jenis Pajak Aset' />
                                </SelectTrigger>
                                <SelectContent>
                                  {listFiscalType
                                    ?.filter(
                                      (item: DropdownItem) =>
                                        item.pkid !== undefined ||
                                        item.id !== undefined,
                                    )
                                    .map((item: DropdownItem) => (
                                      <SelectItem
                                        key={String(item.pkid ?? item.id)}
                                        value={String(item.pkid ?? item.id)}
                                      >
                                        {item.name || ''}
                                      </SelectItem>
                                    ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <label htmlFor='start_depreciation_date'>
                                Tanggal Mulai Penyusutan Aset{' '}
                                {t(
                                  'form_fa_asset_registration_start_depreciation_date',
                                )}
                                <span className='text-red-500'>*</span>
                              </label>
                              <Flatpickr
                                id='start_depreciation_date'
                                name='start_depreciation_date'
                                placeholder='Pilih Tanggal'
                                options={{
                                  dateFormat: 'Y-m-d',
                                  position: isRtl ? 'auto right' : 'auto left',
                                }}
                                className={cn(
                                  'form-input',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('start_depreciation_date') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                onChange={date =>
                                  handleOnChange(
                                    date[0],
                                    'start_depreciation_date',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .start_depreciation_date || ''
                                }
                              />
                            </div>
                          </div>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            <div>
                              <label htmlFor='address'>
                                {t(
                                  'form_fa_asset_registration_address_of_asset',
                                )}
                                <span className='text-red-500'>*</span>
                              </label>
                              <textarea
                                id='address'
                                name='address'
                                rows={3}
                                className={cn(
                                  'form-textarea',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('address') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                placeholder='Enter Address'
                                onChange={e =>
                                  handleOnChange(
                                    String(e.target.value),
                                    'address',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm).address ||
                                  ''
                                }
                                required
                              ></textarea>
                            </div>
                            <div>
                              <label htmlFor='description'>
                                {t('form_fa_asset_registration_description')}
                                <span className='text-red-500'>*</span>
                              </label>
                              <textarea
                                id='description'
                                name='description'
                                rows={3}
                                className={cn(
                                  'form-textarea',
                                  (modal
                                    ? createEmptyField
                                    : updateEmptyField
                                  ).includes('description') &&
                                    'border-red-500 focus:border-red-500',
                                )}
                                placeholder='Enter Description'
                                onChange={e =>
                                  handleOnChange(
                                    String(e.target.value),
                                    'description',
                                  )
                                }
                                value={
                                  (modal ? createForm : updateForm)
                                    .description || ''
                                }
                                required
                              ></textarea>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Tab.Panel>
                    <Tab.Panel>
                      <div>
                        <div className='flex items-start pt-5'>
                          <div className='flex-auto'>
                            <div className='space-y-5'>
                              <div>
                                <label htmlFor='supplier'>
                                  {t(
                                    'form_fa_asset_registration_supplier_of_asset',
                                  )}
                                  <span className='text-red-500'>*</span>
                                </label>
                                <input
                                  id='supplier'
                                  type='text'
                                  placeholder='Nama Supplier'
                                  className={cn(
                                    'form-input',
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('supplier') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                  onChange={e =>
                                    handleOnChange(
                                      String(e.target.value),
                                      'supplier',
                                    )
                                  }
                                  value={
                                    (modal ? createForm : updateForm)
                                      .supplier || ''
                                  }
                                />
                              </div>
                              <div>
                                <label htmlFor='purchase_date'>
                                  {t(
                                    'form_fa_asset_registration_purchase_date_of_asset',
                                  )}
                                  <span className='text-red-500'>*</span>
                                </label>
                                <Flatpickr
                                  id='purchase_date'
                                  name='purchase_date'
                                  placeholder='Pilih Tanggal'
                                  options={{
                                    dateFormat: 'Y-m-d',
                                    position: isRtl
                                      ? 'auto right'
                                      : 'auto left',
                                  }}
                                  className={cn(
                                    'form-input',
                                    (modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('purchase_date') &&
                                      'border-red-500 focus:border-red-500',
                                  )}
                                  onChange={date =>
                                    handleOnChange(date[0], 'purchase_date')
                                  }
                                  value={
                                    (modal ? createForm : updateForm)
                                      .purchase_date || ''
                                  }
                                />
                              </div>
                              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                                <div>
                                  <label htmlFor='price'>
                                    {t(
                                      'form_fa_asset_registration_price_of_asset',
                                    )}
                                    <span className='text-red-500'>*</span>
                                  </label>
                                  <PriceInput
                                    currencyCode='IDR'
                                    placeholder='Harga Satuan Aset'
                                    value={
                                      (modal
                                        ? createForm
                                        : updateForm
                                      ).price?.toString() ?? ''
                                    }
                                    isDisabled={modalEdit}
                                    isError={(modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('price')}
                                    onChange={e =>
                                      handleOnChange(e.target.value, 'price')
                                    }
                                  />
                                </div>
                                <div>
                                  <label htmlFor='quantity'>
                                    Kuantitas (unit){' '}
                                    <span className='text-red-500'>*</span>
                                  </label>
                                  <QuantityInput
                                    quantityUnit='unit'
                                    isDisabled={modalEdit}
                                    isError={(modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('quantity')}
                                    placeholder='Kuantitas Registrasi Aset'
                                    value={
                                      (modal
                                        ? createForm
                                        : updateForm
                                      ).quantity?.toString() ?? ''
                                    }
                                    onChange={e =>
                                      handleOnChange(e.target.value, 'quantity')
                                    }
                                  />
                                </div>
                              </div>
                              <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                                <div>
                                  <label htmlFor='quantity'>
                                    {t(
                                      'form_fa_asset_registration_total_price_of_asset',
                                    )}
                                  </label>
                                  <PriceInput
                                    currencyCode='IDR'
                                    placeholder='Harga Satuan Aset'
                                    value={
                                      (modal
                                        ? createTotalPrice
                                        : updateTotalPrice
                                      ).toString() ?? ''
                                    }
                                    isDisabled={true}
                                    isError={false}
                                  />
                                </div>
                                <div>
                                  <label htmlFor='residual_value'>
                                    {t(
                                      'form_fa_asset_registration_residual_value_of_asset',
                                    )}
                                    <span className='text-red-500'>*</span>
                                  </label>
                                  <PriceInput
                                    currencyCode='IDR'
                                    placeholder='Nilai Sisa'
                                    value={
                                      (modal
                                        ? createForm
                                        : updateForm
                                      ).residual_value?.toString() ?? ''
                                    }
                                    isDisabled={false}
                                    isError={(modal
                                      ? createEmptyField
                                      : updateEmptyField
                                    ).includes('residual_value')}
                                    onChange={e =>
                                      handleOnChange(
                                        e.target.value,
                                        'residual_value',
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Tab.Panel>
                    <Tab.Panel>
                      <div className='pt-5'>
                        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                          <div>
                            <label htmlFor='account_of_asset'>
                              {t('form_fa_asset_registration_account_of_asset')}
                              <span className='text-red-500'>*</span>
                            </label>
                            <CoaDropdown
                              value={Number(
                                (modal ? createForm : updateForm)
                                  .account_of_asset,
                              )}
                              onChange={val =>
                                handleOnChange(val, 'account_of_asset')
                              }
                              placeholder='Pilih Akun Aset'
                              accountTypeId='FIXED_ASSET'
                              error={(modal
                                ? createEmptyField
                                : updateEmptyField
                              ).includes('account_of_asset')}
                            />
                          </div>
                          <div>
                            <label htmlFor='account_modal_asset'>
                              {t(
                                'form_fa_asset_registration_account_modal_asset',
                              )}
                              <span className='text-red-500'>*</span>
                            </label>
                            <CoaDropdown
                              value={Number(
                                (modal ? createForm : updateForm)
                                  .account_modal_asset,
                              )}
                              onChange={val =>
                                handleOnChange(val, 'account_modal_asset')
                              }
                              placeholder='Pilih Akun Modal Aset'
                              accountTypeId='EQUITY'
                              error={(modal
                                ? createEmptyField
                                : updateEmptyField
                              ).includes('account_modal_asset')}
                            />
                          </div>
                          <div>
                            <label htmlFor='account_depreciation_expense_asset'>
                              {t(
                                'form_fa_asset_registration_account_depreciation_expense_asset',
                              )}
                              <span className='text-red-500'>*</span>
                            </label>
                            <CoaDropdown
                              value={Number(
                                (modal ? createForm : updateForm)
                                  .account_depreciation_expense_asset,
                              )}
                              onChange={val =>
                                handleOnChange(
                                  val,
                                  'account_depreciation_expense_asset',
                                )
                              }
                              placeholder='Pilih Akun Beban Penyusutan Aset'
                              accountTypeId={['EXPENSE', 'OTHER_EXPENSE']}
                              error={(modal
                                ? createEmptyField
                                : updateEmptyField
                              ).includes('account_depreciation_expense_asset')}
                            />
                          </div>
                          <div>
                            <label htmlFor='account_accumulated_depreciation_asset'>
                              {t(
                                'form_fa_asset_registration_account_accumulated_depreciation_asset',
                              )}
                              <span className='text-red-500'>*</span>
                            </label>
                            <CoaDropdown
                              value={Number(
                                (modal ? createForm : updateForm)
                                  .account_accumulated_depreciation_asset,
                              )}
                              onChange={val =>
                                handleOnChange(
                                  val,
                                  'account_accumulated_depreciation_asset',
                                )
                              }
                              placeholder='Pilih Akun Akumulasi Penyusutan Aset'
                              accountTypeId='ACCUMULATED_DEPRECIATION'
                              error={(modal
                                ? createEmptyField
                                : updateEmptyField
                              ).includes(
                                'account_accumulated_depreciation_asset',
                              )}
                            />
                          </div>
                        </div>
                      </div>
                    </Tab.Panel>
                    <Tab.Panel>Disabled</Tab.Panel>
                  </Tab.Panels>
                </Tab.Group>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='kop-btn kop-btn-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={modal ? handleCreate : handleUpdate}
                    type='button'
                    className='kop-btn kop-btn-primary ltr:ml-4 rtl:mr-4'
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

export default ModalRegisterAsset;
