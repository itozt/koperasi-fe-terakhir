import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateInventoryWarehouse } from '@/hooks/inventory/inventory_warehouse/useCreateInventoryWarehouse';
import { useGetInventoryWarehouseByPkid } from '@/hooks/inventory/inventory_warehouse/useGetInventoryWarehouseByPkid';
import { useUpdateItemWarehouse } from '@/hooks/inventory/inventory_warehouse/useUpdateItemWarehouse';
import { useGetAllItemForDropdown } from '@/hooks/inventory/items/item/useGetAllItemForDropdown';

import { IRootState } from '@/store';

import { inventoryReceiveItemInitialState } from '@/helpers/utils/inventory/inventory_receive_item';
import { inventoryWarehouseInitialState } from '@/helpers/utils/inventory/inventory_warehouse';

interface IModalInventoryWarehouseProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  number: string | number;
}
interface SelectedOption {
  value: string | number | null | undefined;
  label: string | number;
}
const ModalInventoryWarehouse = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalInventoryWarehouseProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { t } = getTranslation();
  const selectedInventoryWarehouse = useSelector(
    (state: IRootState) => state.themeConfig.selectedInventoryWarehouse,
  );
  const { mutateAsync: createInventoryWarehouse } =
    useCreateInventoryWarehouse();
  const { mutateAsync: updateInventoryWarehouse } = useUpdateItemWarehouse();

  const [form, setForm] = useState(inventoryWarehouseInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const { data: listItem } = useGetAllItemForDropdown();
  const {
    data: inventoryWarehouseDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetInventoryWarehouseByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (inventoryWarehouseDetail && modalEdit) {
      setForm(inventoryWarehouseDetail);
    }
  }, [inventoryWarehouseDetail, modalEdit]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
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
      'pkid',
      'tenant_id',
      'reorder_level',
      'expiry_date',
      'last_restocked',
      'reorder_quantity',
      'warehouse_pkid',
    ];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === 0 ||
        temp[field as keyof typeof temp] === undefined
      ) {
        requiredField.push(field);
      }
    });

    if (requiredField.length > 0) {
      setEmptyField(requiredField);
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      toast.error('Please fill all mandatory field');
    } else {
      const confirmed = window.confirm('Are you sure you want to save?');
      if (confirmed) {
          try {
            if (modalEdit) {
              const tempForm = { ...form };
              const formAfterDeletion = deleteBaseAttributes(tempForm);

              await updateInventoryWarehouse({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createInventoryWarehouse({
                ...form,
                warehouse_pkid: selectedInventoryWarehouse,
              });
              setModal(false);
            }
            setForm(inventoryWarehouseInitialState);
            setEmptyField([]);
            toast.success('Your asset has been saved.');
            refetch();
          } catch {
            toast.error('Something went wrong');
          }
      }
    }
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
    }

    setForm({ ...form, [name]: value });
  };
  const handleCancel = () => {
    if (
      JSON.stringify(form) === JSON.stringify(inventoryReceiveItemInitialState)
    ) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(inventoryWarehouseInitialState);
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
            setForm(inventoryWarehouseInitialState);
            setEmptyField([]);
          } catch {
            toast.error('Something went wrong');
          }
      }
    }
  };

  const handleNumericInput = (value: string) => {
    const sanitizedValue = value.replace(/[^0-9,]/g, '');

    const parts = sanitizedValue.split(',');
    if (parts.length > 2) {
      return parts[0] + ',' + parts[1];
    }

    let integerPart = parts[0].replace(/^0+(?=\d)/, '');
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    const result =
      parts.length === 2 ? `${integerPart},${parts[1]}` : integerPart;

    return result;
  };

  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(inventoryWarehouseInitialState);
    }
    if (modal) {
      setModal(false);
    }
  };

  return (
    <div>
      <Transition appear show={modal || modalEdit} as={Fragment}>
        <Dialog
          as='div'
          open={modal || modalEdit}
          onClose={() => {
            if (modalEdit) {
              setModalEdit(true);
            }
            if (modal) {
              setModal(true);
            }
          }}
        >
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
                    {modal ? 'New' : 'Edit'} Inventory Warehouse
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
                        <label htmlFor='item_pkid'>
                          {t('form_in_inventory_warehouse_item_name')}{' '}
                          <span style={{ color: 'red' }}>*</span>
                        </label>
                        <Select
                          id='item_pkid'
                          placeholder='Choose Item'
                          options={listItem?.map((item: OptionSelect) => ({
                            value: item.pkid,
                            label: item.name,
                          }))}
                          isSearchable={true}
                          isClearable={true}
                          className='basic-single'
                          onChange={(selectedOption: SelectedOption | null) =>
                            handleOnChange(
                              selectedOption?.value || null,
                              'item_pkid',
                            )
                          }
                          menuPortalTarget={document.body}
                          value={
                            form.item_pkid
                              ? {
                                  value: form.item_pkid ?? '',
                                  label:
                                    listItem?.find(
                                      (item: OptionSelect) =>
                                        item.pkid === form.item_pkid,
                                    )?.name ?? '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('item_pkid')
                                ? 'red'
                                : '',
                              zIndex: 9999,
                            }),
                            menuPortal: provided => ({
                              ...provided,
                              zIndex: 9999,
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor='quantity'>
                          {t('form_in_inventory_warehouse_quantity')}{' '}
                          <span style={{ color: 'red' }}>*</span>
                        </label>
                        <input
                          id='quantity'
                          name='quantity'
                          type='text'
                          placeholder='Item Quantity'
                          className='form-input'
                          onChange={e =>
                            handleOnChange(
                              handleNumericInput(e.target.value),
                              'quantity',
                            )
                          }
                          value={form.quantity || ''}
                          style={{
                            borderColor: emptyField.includes('quantity')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                      <div>
                        <label htmlFor='reorder_level'>
                          {t('form_in_inventory_warehouse_reorder_level')}
                        </label>
                        <input
                          id='reorder_level'
                          name='reorder_level'
                          type='text'
                          placeholder='Reorder level'
                          className='form-input'
                          onChange={e =>
                            handleOnChange(
                              handleNumericInput(e.target.value),
                              'reorder_level',
                            )
                          }
                          value={form.reorder_level || ''}
                          style={{
                            borderColor: emptyField.includes('reorder_level')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor='reorder_quantity'>
                          {t('form_in_inventory_warehouse_reorder_quantity')}
                        </label>
                        <input
                          id='reorder_quantity'
                          name='reorder_quantity'
                          type='text'
                          placeholder='Reorder Quantity'
                          className='form-input'
                          onChange={e =>
                            handleOnChange(
                              handleNumericInput(e.target.value),
                              'reorder_quantity',
                            )
                          }
                          value={form.reorder_quantity || ''}
                          style={{
                            borderColor: emptyField.includes('reorder_quantity')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                      <div>
                        <label htmlFor='last_restocked'>
                          {t('form_in_inventory_warehouse_last_restocked')}
                        </label>
                        <Flatpickr
                          id='last_restocked'
                          name='last_restocked'
                          placeholder='Select Date'
                          options={{
                            dateFormat: 'Y-m-d',
                            position: isRtl ? 'auto right' : 'auto left',
                          }}
                          className='form-input'
                          onChange={date =>
                            handleOnChange(date[0], 'last_restocked')
                          }
                          value={form.last_restocked || ''}
                          style={{
                            borderColor: emptyField.includes('last_restocked')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor='expiry_date'>
                          {t('form_in_inventory_warehouse_expiry_date')}
                        </label>
                        <Flatpickr
                          id='expiry_date'
                          name='expiry_date'
                          placeholder='Select Date'
                          options={{
                            dateFormat: 'Y-m-d',
                            position: isRtl ? 'auto right' : 'auto left',
                          }}
                          className='form-input'
                          onChange={date =>
                            handleOnChange(date[0], 'expiry_date')
                          }
                          value={form.expiry_date || ''}
                          style={{
                            borderColor: emptyField.includes('expiry_date')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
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
    </div>
  );
};

export default ModalInventoryWarehouse;
