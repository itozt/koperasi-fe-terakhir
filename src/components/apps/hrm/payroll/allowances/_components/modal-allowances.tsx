import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateAllowance } from '@/hooks/hrm/allowance/useCreateAllowance';
import { useGetAllowanceByPkid } from '@/hooks/hrm/allowance/useGetAllowanceByPkid';
import { useUpdateAllowance } from '@/hooks/hrm/allowance/useUpdateAllowance';

import { IRootState } from '@/store';

import { allowanceInitialState } from '@/helpers/utils/hrm/allowance';

interface IModalAllowancesProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

interface SelectedOption {
  value: string;
  label: string;
}

const optionsType = [
  { value: 'FAMILY', label: 'Family Allowance' },
  { value: 'HONOR', label: 'Honor Allowance' },
  { value: 'PERFORMANCE', label: 'Performance Allowance' },
  { value: 'TRANSPORTATION', label: 'Transportation' },
  { value: 'MEAL', label: 'Meal Allowance' },
  { value: 'HOUSING', label: 'Housing Allowance' },
  { value: 'EDUCATION', label: 'Education Allowance' },
  { value: 'HEALTH', label: 'Health Allowance' },
  { value: 'OTHER', label: 'Other' },
];

const optionsCalculationType = [
  { value: 'FIXED', label: 'Fixed Amount' },
  { value: 'PERCENTAGE', label: 'Percentage' },
  { value: 'FORMULA', label: 'Formula' },
];

const optionsRecurringType = [
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'QUARTERLY', label: 'Quarterly' },
  { value: 'SEMI_ANNUALLY', label: 'Semi-Annually' },
  { value: 'ANNUALLY', label: 'Annually' },
  { value: 'ONE_TIME', label: 'One Time' },
];

const optionsStatus = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
  { value: 'SUSPENDED', label: 'Suspended' },
];

const ModalAllowances = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalAllowancesProps) => {
  const { mutateAsync: createAllowance } = useCreateAllowance();
  const { mutateAsync: updateAllowance } = useUpdateAllowance();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(allowanceInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const {
    data: allowanceDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetAllowanceByPkid(pkid);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      refetchDetail();
      setForm(allowanceDetail);
    }
  }, [pkid, modalEdit, allowanceDetail, isLoading, refetchDetail]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'updated_by',
      'updated_date',
      'updated_host',
      'deleted_by',
      'deleted_date',
      'deleted_host',
    ] as string[];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === '' ||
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
  const handleOnChange = (value: string, key: string) => {
    setForm({ ...form, [key]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(allowanceInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(allowanceInitialState);
      setEmptyField([]);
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
          try {
            if (modalEdit) {
              setModalEdit(false);
            }
            if (modal) {
              setModal(false);
            }
            setForm(allowanceInitialState);
            setEmptyField([]);
          } catch {
            await Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      await Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You will not be able to revert this!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Save it!',
        cancelButtonText: 'No, cancel!',
      }).then(async result => {
        if (result.isConfirmed) {
          try {
            if (modalEdit) {
              const tempForm = { ...form };
              const formAfterDeletion = deleteBaseAttributes(tempForm);
              await updateAllowance({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createAllowance(form);
              setModal(false);
            }
            setForm(allowanceInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your allowance name has been saved.',
              'success',
            ).then(() => {
              refetch();
            });
          } catch {
            await Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };

  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(allowanceInitialState);
    }
    if (modal) {
      setModal(false);
    }
  };

  return (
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
                <h5 className='text-lg font-bold'>Allowance Names</h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                  {/* Code */}
                  <div>
                    <label htmlFor='code'>
                      Code <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='code'
                      name='code'
                      type='text'
                      placeholder='e.g., ALW-001'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'code')
                      }
                      value={form.code || ''}
                      style={{
                        borderColor: emptyField.includes('code') ? 'red' : '',
                      }}
                    />
                  </div>

                  {/* Name */}
                  <div>
                    <label htmlFor='name'>
                      Allowance Name <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='name'
                      name='name'
                      type='text'
                      placeholder='e.g., Transport Allowance'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'name')
                      }
                      value={form.name || ''}
                      style={{
                        borderColor: emptyField.includes('name') ? 'red' : '',
                      }}
                    />
                  </div>

                  {/* Allowance Type */}
                  <div>
                    <label htmlFor='allowance_type'>
                      Allowance Type <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='allowance_type'
                      name='allowance_type'
                      placeholder='Select Type'
                      className='basic-single'
                      options={optionsType}
                      isSearchable={true}
                      isClearable={true}
                      maxMenuHeight={150}
                      styles={{
                        menu: provided => ({
                          ...provided,
                          zIndex: 9999,
                        }),
                        control: provided => ({
                          ...provided,
                          borderColor: emptyField.includes('allowance_type')
                            ? 'red'
                            : '',
                        }),
                      }}
                      onChange={(selectedOption: SelectedOption | null) =>
                        handleOnChange(
                          selectedOption?.value || '',
                          'allowance_type',
                        )
                      }
                      value={
                        form.allowance_type
                          ? optionsType.find(
                              opt => opt.value === form.allowance_type,
                            )
                          : null
                      }
                    />
                  </div>

                  {/* Calculation Type */}
                  <div>
                    <label htmlFor='calculation_type'>
                      Calculation Type <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='calculation_type'
                      name='calculation_type'
                      placeholder='Select Calculation Type'
                      className='basic-single'
                      options={optionsCalculationType}
                      isSearchable={true}
                      isClearable={true}
                      maxMenuHeight={150}
                      styles={{
                        menu: provided => ({
                          ...provided,
                          zIndex: 9999,
                        }),
                        control: provided => ({
                          ...provided,
                          borderColor: emptyField.includes('calculation_type')
                            ? 'red'
                            : '',
                        }),
                      }}
                      onChange={(selectedOption: SelectedOption | null) =>
                        handleOnChange(
                          selectedOption?.value || '',
                          'calculation_type',
                        )
                      }
                      value={
                        form.calculation_type
                          ? optionsCalculationType.find(
                              opt => opt.value === form.calculation_type,
                            )
                          : null
                      }
                    />
                  </div>

                  {/* Amount (if FIXED) */}
                  {form.calculation_type === 'FIXED' && (
                    <div>
                      <label htmlFor='amount'>Fixed Amount</label>
                      <input
                        id='amount'
                        name='amount'
                        type='number'
                        placeholder='0'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'amount')
                        }
                        value={form.amount || ''}
                      />
                    </div>
                  )}

                  {/* Percentage (if PERCENTAGE) */}
                  {form.calculation_type === 'PERCENTAGE' && (
                    <div>
                      <label htmlFor='percentage'>Percentage (%)</label>
                      <input
                        id='percentage'
                        name='percentage'
                        type='number'
                        placeholder='0'
                        step='0.01'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'percentage')
                        }
                        value={form.percentage || ''}
                      />
                    </div>
                  )}

                  {/* Formula (if FORMULA) */}
                  {form.calculation_type === 'FORMULA' && (
                    <div className='md:col-span-2'>
                      <label htmlFor='calculation_formula'>
                        Calculation Formula
                      </label>
                      <input
                        id='calculation_formula'
                        name='calculation_formula'
                        type='text'
                        placeholder='e.g., base_salary * 0.1'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            String(e.target.value),
                            'calculation_formula',
                          )
                        }
                        value={form.calculation_formula || ''}
                      />
                    </div>
                  )}

                  {/* Recurring Type */}
                  <div>
                    <label htmlFor='recurring_type'>
                      Recurring Type <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='recurring_type'
                      name='recurring_type'
                      placeholder='Select Recurring Type'
                      className='basic-single'
                      options={optionsRecurringType}
                      isSearchable={true}
                      isClearable={true}
                      maxMenuHeight={150}
                      styles={{
                        menu: provided => ({
                          ...provided,
                          zIndex: 9999,
                        }),
                        control: provided => ({
                          ...provided,
                          borderColor: emptyField.includes('recurring_type')
                            ? 'red'
                            : '',
                        }),
                      }}
                      onChange={(selectedOption: SelectedOption | null) =>
                        handleOnChange(
                          selectedOption?.value || '',
                          'recurring_type',
                        )
                      }
                      value={
                        form.recurring_type
                          ? optionsRecurringType.find(
                              opt => opt.value === form.recurring_type,
                            )
                          : null
                      }
                    />
                  </div>

                  {/* Status */}
                  <div>
                    <label htmlFor='status'>
                      Status <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='status'
                      name='status'
                      placeholder='Select Status'
                      className='basic-single'
                      options={optionsStatus}
                      isSearchable={true}
                      isClearable={true}
                      maxMenuHeight={150}
                      styles={{
                        menu: provided => ({
                          ...provided,
                          zIndex: 9999,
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
                        form.status
                          ? optionsStatus.find(opt => opt.value === form.status)
                          : null
                      }
                    />
                  </div>

                  {/* Effective Date */}
                  <div>
                    <label htmlFor='effective_date'>
                      Effective Date <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='effective_date'
                      name='effective_date'
                      type='date'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'effective_date')
                      }
                      value={
                        form.effective_date
                          ? new Date(form.effective_date)
                              .toISOString()
                              .split('T')[0]
                          : ''
                      }
                      style={{
                        borderColor: emptyField.includes('effective_date')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>

                  {/* End Date */}
                  <div>
                    <label htmlFor='end_date'>End Date (Optional)</label>
                    <input
                      id='end_date'
                      name='end_date'
                      type='date'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'end_date')
                      }
                      value={
                        form.end_date
                          ? new Date(form.end_date).toISOString().split('T')[0]
                          : ''
                      }
                    />
                  </div>

                  {/* Is Taxable */}
                  <div className='flex items-center gap-2'>
                    <input
                      id='is_taxable'
                      name='is_taxable'
                      type='checkbox'
                      className='form-checkbox'
                      onChange={e =>
                        handleOnChange(String(e.target.checked), 'is_taxable')
                      }
                      checked={form.is_taxable}
                    />
                    <label htmlFor='is_taxable' className='cursor-pointer'>
                      Is Taxable
                    </label>
                  </div>

                  {/* Is BPJS Component */}
                  <div className='flex items-center gap-2'>
                    <input
                      id='is_bpjs_component'
                      name='is_bpjs_component'
                      type='checkbox'
                      className='form-checkbox'
                      onChange={e =>
                        handleOnChange(
                          String(e.target.checked),
                          'is_bpjs_component',
                        )
                      }
                      checked={form.is_bpjs_component}
                    />
                    <label
                      htmlFor='is_bpjs_component'
                      className='cursor-pointer'
                    >
                      Include in BPJS Calculation
                    </label>
                  </div>

                  {/* Description */}
                  <div className='md:col-span-2'>
                    <label htmlFor='description'>Description</label>
                    <textarea
                      id='description'
                      name='description'
                      rows={3}
                      placeholder='Enter description...'
                      className='form-textarea'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'description')
                      }
                      value={form.description || ''}
                    />
                  </div>

                  {/* Notes */}
                  <div className='md:col-span-2'>
                    <label htmlFor='notes'>Notes</label>
                    <textarea
                      id='notes'
                      name='notes'
                      rows={2}
                      placeholder='Additional notes...'
                      className='form-textarea'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'notes')
                      }
                      value={form.notes || ''}
                    />
                  </div>
                </div>

                <div className='mt-8 flex items-center justify-end gap-3'>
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
                    className='btn btn-primary'
                  >
                    {modalEdit ? 'Update' : 'Save'}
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

export default ModalAllowances;
