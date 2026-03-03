import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateReduction } from '@/hooks/hrm/reduction/useCreateReduction';
import { useGetReductionByPkid } from '@/hooks/hrm/reduction/useGetReductionByPkid';
import { useUpdateReduction } from '@/hooks/hrm/reduction/useUpdateReduction';

import { IRootState } from '@/store';

import {
  CalculationType,
  RecurringType,
  reductionInitialState,
  ReductionStatus,
  ReductionType,
} from '@/helpers/utils/hrm/reduction';
interface IModalReductionNamesProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalReductionNames = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalReductionNamesProps) => {
  const { mutateAsync: createReduction } = useCreateReduction();
  const { mutateAsync: updateReduction } = useUpdateReduction();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(reductionInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);

  const {
    data: reductionDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetReductionByPkid(pkid);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      refetchDetail();
      setForm(reductionDetail);
    }
  }, [pkid, modalEdit, reductionDetail, isLoading, refetchDetail]);
  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'pkid',
      'amount',
      'percentage',
      'calculation_formula',
      'minimum_amount',
      'maximum_amount',
      'applicable_positions',
      'applicable_departments',
      'end_date',
      'description',
      'notes',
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
  const handleOnChange = (
    value: string | number | boolean | Date | undefined,
    key: string,
  ) => {
    setForm({ ...form, [key]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(reductionInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(reductionInitialState);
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
            setForm(reductionInitialState);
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

              await updateReduction({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createReduction(form);
              setModal(false);
            }
            setForm(reductionInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your reduction has been saved.',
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
      setForm(reductionInitialState);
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
                {' '}
                <h5 className='text-lg font-bold'>
                  {modalEdit ? 'Edit ' : 'New '}Reduction
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>{' '}
              <div className='p-5'>
                <div className='space-y-5'>
                  <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                    <div>
                      <label htmlFor='code'>
                        Code
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='code'
                        name='code'
                        type='text'
                        placeholder='Reduction Code'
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
                    <div>
                      <label htmlFor='name'>
                        Name
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='name'
                        name='name'
                        type='text'
                        placeholder='Reduction Name'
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
                  </div>

                  <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                    <div>
                      <label htmlFor='reduction_type'>
                        Reduction Type
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='reduction_type'
                        name='reduction_type'
                        className='form-select'
                        onChange={e =>
                          handleOnChange(
                            e.target.value as ReductionType,
                            'reduction_type',
                          )
                        }
                        value={form.reduction_type || ''}
                        style={{
                          borderColor: emptyField.includes('reduction_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Type</option>
                        {Object.values(ReductionType).map(type => (
                          <option key={type} value={type}>
                            {type.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor='calculation_type'>
                        Calculation Type
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='calculation_type'
                        name='calculation_type'
                        className='form-select'
                        onChange={e =>
                          handleOnChange(
                            e.target.value as CalculationType,
                            'calculation_type',
                          )
                        }
                        value={form.calculation_type || ''}
                        style={{
                          borderColor: emptyField.includes('calculation_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Type</option>
                        {Object.values(CalculationType).map(type => (
                          <option key={type} value={type}>
                            {type.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {form.calculation_type === CalculationType.FIXED && (
                    <div>
                      <label htmlFor='amount'>Amount</label>
                      <input
                        id='amount'
                        name='amount'
                        type='number'
                        placeholder='Amount'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'amount')
                        }
                        value={form.amount || ''}
                      />
                    </div>
                  )}

                  {form.calculation_type === CalculationType.PERCENTAGE && (
                    <div>
                      <label htmlFor='percentage'>Percentage (%)</label>
                      <input
                        id='percentage'
                        name='percentage'
                        type='number'
                        placeholder='Percentage'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'percentage')
                        }
                        value={form.percentage || ''}
                      />
                    </div>
                  )}

                  {form.calculation_type === CalculationType.FORMULA && (
                    <div>
                      <label htmlFor='calculation_formula'>
                        Calculation Formula
                      </label>
                      <textarea
                        id='calculation_formula'
                        name='calculation_formula'
                        placeholder='Formula'
                        className='form-textarea'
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

                  <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                    <div>
                      <label htmlFor='recurring_type'>
                        Recurring Type
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='recurring_type'
                        name='recurring_type'
                        className='form-select'
                        onChange={e =>
                          handleOnChange(
                            e.target.value as RecurringType,
                            'recurring_type',
                          )
                        }
                        value={form.recurring_type || ''}
                        style={{
                          borderColor: emptyField.includes('recurring_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        {Object.values(RecurringType).map(type => (
                          <option key={type} value={type}>
                            {type.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor='status'>
                        Status
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='status'
                        name='status'
                        className='form-select'
                        onChange={e =>
                          handleOnChange(
                            e.target.value as ReductionStatus,
                            'status',
                          )
                        }
                        value={form.status || ''}
                        style={{
                          borderColor: emptyField.includes('status')
                            ? 'red'
                            : '',
                        }}
                      >
                        {Object.values(ReductionStatus).map(status => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                    <div>
                      <label htmlFor='effective_date'>
                        Effective Date
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='effective_date'
                        name='effective_date'
                        type='date'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            new Date(e.target.value),
                            'effective_date',
                          )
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
                    <div>
                      <label htmlFor='end_date'>End Date</label>
                      <input
                        id='end_date'
                        name='end_date'
                        type='date'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            e.target.value
                              ? new Date(e.target.value)
                              : undefined,
                            'end_date',
                          )
                        }
                        value={
                          form.end_date
                            ? new Date(form.end_date)
                                .toISOString()
                                .split('T')[0]
                            : ''
                        }
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
                    <div className='flex items-center'>
                      <input
                        id='is_taxable'
                        name='is_taxable'
                        type='checkbox'
                        className='form-checkbox'
                        onChange={e =>
                          handleOnChange(e.target.checked, 'is_taxable')
                        }
                        checked={form.is_taxable || false}
                      />
                      <label htmlFor='is_taxable' className='ml-2'>
                        Is Taxable
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                    </div>
                    <div className='flex items-center'>
                      <input
                        id='is_bpjs_component'
                        name='is_bpjs_component'
                        type='checkbox'
                        className='form-checkbox'
                        onChange={e =>
                          handleOnChange(e.target.checked, 'is_bpjs_component')
                        }
                        checked={form.is_bpjs_component || false}
                      />
                      <label htmlFor='is_bpjs_component' className='ml-2'>
                        Is BPJS Component
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                    </div>
                    <div className='flex items-center'>
                      <input
                        id='requires_approval'
                        name='requires_approval'
                        type='checkbox'
                        className='form-checkbox'
                        onChange={e =>
                          handleOnChange(e.target.checked, 'requires_approval')
                        }
                        checked={form.requires_approval || false}
                      />
                      <label htmlFor='requires_approval' className='ml-2'>
                        Requires Approval
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                    </div>
                  </div>

                  {form.requires_approval && (
                    <div>
                      <label htmlFor='approval_levels'>
                        Approval Levels
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='approval_levels'
                        name='approval_levels'
                        type='number'
                        placeholder='Number of approval levels'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'approval_levels',
                          )
                        }
                        value={form.approval_levels || ''}
                        style={{
                          borderColor: emptyField.includes('approval_levels')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor='description'>Description</label>
                    <textarea
                      id='description'
                      name='description'
                      placeholder='Description'
                      className='form-textarea'
                      rows={3}
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'description')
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

export default ModalReductionNames;
