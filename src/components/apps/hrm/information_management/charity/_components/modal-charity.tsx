import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateCharity } from '@/hooks/hrm/charity/useCreateCharity';
import { useGetCharityByPkid } from '@/hooks/hrm/charity/useGetCharityByPkid';
import { useUpdateCharity } from '@/hooks/hrm/charity/useUpdateCharity';

import { IRootState } from '@/store';

import { charityInitialState } from '@/helpers/utils/hrm/charity';

interface IModalRegisterCharityProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const organizationTypeOptions = [
  { value: 'FOUNDATION', label: 'Foundation' },
  { value: 'ASSOCIATION', label: 'Association' },
];
const contributionTypeOptions = [
  { value: 'FIXED', label: 'Fixed' },
  { value: 'PERCENTAGE', label: 'Percentage' },
  { value: 'BOTH', label: 'Both' },
];
const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const ModalCharity = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterCharityProps) => {
  const { mutateAsync: createCharity } = useCreateCharity();
  const { mutateAsync: updateCharity } = useUpdateCharity();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(charityInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);

  const {
    data: charityDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetCharityByPkid(pkid);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      refetchDetail();
      setForm(charityDetail);
    }
  }, [pkid, modalEdit, charityDetail, isLoading, refetchDetail]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'pkid',
      'legal_name',
      'postal_code',
      'alternative_phone',
      'website',
      'pic_email',
      'fixed_amount',
      'percentage_amount',
      'min_contribution',
      'max_contribution',
      'description',
      'notes',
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

  const handleOnChange = (value: string | number | boolean, key: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(charityInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(charityInitialState);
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
            setForm(charityInitialState);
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

              await updateCharity({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createCharity(form);
              setModal(false);
            }
            setForm(charityInitialState);
            setEmptyField([]);
            Swal.fire('Saved!', 'Your charity has been saved.', 'success').then(
              () => {
                refetch();
              },
            );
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
      setForm(charityInitialState);
    }
    if (modal) {
      setModal(false);
    }
  };

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={() => setModal(true)}>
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
                  {modalEdit ? 'Edit' : 'New'} Charity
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
                <div className='grid grid-cols-1 md:grid-cols-3 gap-6 space-y-0'>
                  {/* Column 1 */}
                  <div className='space-y-5'>
                    <div>
                      <label>
                        Code<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.code || ''}
                        onChange={e => handleOnChange(e.target.value, 'code')}
                        style={{
                          borderColor: emptyField.includes('code') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Name<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.name || ''}
                        onChange={e => handleOnChange(e.target.value, 'name')}
                        style={{
                          borderColor: emptyField.includes('name') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Organization Type<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        className='form-input'
                        value={form.organization_type || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'organization_type')
                        }
                        style={{
                          borderColor: emptyField.includes('organization_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Type</option>
                        {organizationTypeOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label>
                        Address<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.address || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'address')
                        }
                        style={{
                          borderColor: emptyField.includes('address')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        City<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.city || ''}
                        onChange={e => handleOnChange(e.target.value, 'city')}
                        style={{
                          borderColor: emptyField.includes('city') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Province<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.province || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'province')
                        }
                        style={{
                          borderColor: emptyField.includes('province')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Phone<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.phone || ''}
                        onChange={e => handleOnChange(e.target.value, 'phone')}
                        style={{
                          borderColor: emptyField.includes('phone')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Email<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='email'
                        className='form-input'
                        value={form.email || ''}
                        onChange={e => handleOnChange(e.target.value, 'email')}
                        style={{
                          borderColor: emptyField.includes('email')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  {/* Column 2 */}
                  <div className='space-y-5'>
                    <div>
                      <label>
                        PIC Name<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.pic_name || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'pic_name')
                        }
                        style={{
                          borderColor: emptyField.includes('pic_name')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        PIC Phone<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.pic_phone || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'pic_phone')
                        }
                        style={{
                          borderColor: emptyField.includes('pic_phone')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Bank Name<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.bank_name || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'bank_name')
                        }
                        style={{
                          borderColor: emptyField.includes('bank_name')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Bank Account Number
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.bank_account_number || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'bank_account_number')
                        }
                        style={{
                          borderColor: emptyField.includes(
                            'bank_account_number',
                          )
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Bank Account Name<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.bank_account_name || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'bank_account_name')
                        }
                        style={{
                          borderColor: emptyField.includes('bank_account_name')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>
                        Contribution Type<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        className='form-input'
                        value={form.contribution_type || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'contribution_type')
                        }
                        style={{
                          borderColor: emptyField.includes('contribution_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Type</option>
                        {contributionTypeOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label>
                        Tax Deductible<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        className='form-input'
                        value={form.tax_deduction ? 'true' : 'false'}
                        onChange={e =>
                          handleOnChange(
                            e.target.value === 'true',
                            'tax_deductible',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('tax_deductible')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select</option>
                        <option value='true'>Yes</option>
                        <option value='false'>No</option>
                      </select>
                    </div>
                    <div>
                      <label>
                        Status<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        className='form-input'
                        value={form.status || ''}
                        onChange={e => handleOnChange(e.target.value, 'status')}
                        style={{
                          borderColor: emptyField.includes('status')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Status</option>
                        {statusOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    {/* Optional fields */}
                    <div>
                      <label>Legal Name</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.legal_name || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'legal_name')
                        }
                      />
                    </div>
                    <div>
                      <label>Postal Code</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.postal_code || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'postal_code')
                        }
                      />
                    </div>
                    <div>
                      <label>Alternative Phone</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.alternative_phone || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'alternative_phone')
                        }
                      />
                    </div>
                  </div>
                  {/* Column 3 */}
                  <div className='space-y-5'>
                    <div>
                      <label>Website</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.website || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'website')
                        }
                      />
                    </div>
                    <div>
                      <label>PIC Email</label>
                      <input
                        type='email'
                        className='form-input'
                        value={form.pic_email || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'pic_email')
                        }
                      />
                    </div>
                    <div>
                      <label>Fixed Amount</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.fixed_amount || ''}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'fixed_amount')
                        }
                      />
                    </div>
                    <div>
                      <label>Percentage Amount</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.percentage_amount || ''}
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'percentage_amount',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label>Min Contribution</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.min_contribution || ''}
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'min_contribution',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label>Max Contribution</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.max_contribution || ''}
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'max_contribution',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label>Description</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.description || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'description')
                        }
                      />
                    </div>
                    <div>
                      <label>Notes</label>
                      <input
                        type='text'
                        className='form-input'
                        value={form.notes || ''}
                        onChange={e => handleOnChange(e.target.value, 'notes')}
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
  );
};
export default ModalCharity;
