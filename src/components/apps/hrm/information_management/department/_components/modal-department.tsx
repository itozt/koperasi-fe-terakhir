import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateDepartment } from '@/hooks/hrm/department/useCreateDepartment';
import { useGetDepartmentByPkid } from '@/hooks/hrm/department/useGetDepartmentByPkid';
import { useUpdateDepartment } from '@/hooks/hrm/department/useUpdateDepartment';

import { IRootState } from '@/store';

import { departmentInitialState } from '@/helpers/utils/hrm/department';

interface IModalRegisterDepartmentProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalDepartment = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterDepartmentProps) => {
  const { mutateAsync: createDepartment } = useCreateDepartment();
  const { mutateAsync: updateDepartment } = useUpdateDepartment();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(departmentInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);

  const {
    data: departmentDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetDepartmentByPkid(pkid);
  const departmentTypeOptions = [
    { value: 'CORE', label: 'Core' },
    { value: 'SUPPORT', label: 'Support' },
    { value: 'PROJECT', label: 'Project' },
    { value: 'TEMPORARY', label: 'Temporary' },
  ];
  const statusOptions = [
    { value: 'Active', label: 'Active' },
    { value: 'Inactive', label: 'Inactive' },
    { value: 'Merged', label: 'Merged' },
    { value: 'Dissolved', label: 'Dissolved' },
  ];
  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      refetchDetail();
      setForm(departmentDetail);
    }
  }, [pkid, modalEdit, departmentDetail, isLoading, refetchDetail]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'pkid',
      'parent_department_pkid',
      'department_head_pkid',
      'cost_center_code',
      'budget_code',
      'location',
      'phone',
      'email',
      'end_date',
      'max_employee_count',
      'description',
      'responsibilities',
      'objectives',
      'notes',
      'tenant_id',
      'updated_by',
      'updated_date',
      'updated_host',
      'deleted_by',
      'deleted_date',
      'deleted_host',
      'is_deleted',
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
  const handleOnChange = (value: string | number, key: string) => {
    setForm({ ...form, [key]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(departmentInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(departmentInitialState);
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
            setForm(departmentInitialState);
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

              await updateDepartment({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createDepartment(form);
              setModal(false);
            }
            setForm(departmentInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your department has been saved.',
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
      setForm(departmentInitialState);
    }
    if (modal) {
      setModal(false);
    }
  };

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={() => setModal(true)}>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {modalEdit ? 'Edit' : 'New'} Department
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
                      <label htmlFor='code'>
                        Code<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='code'
                        name='code'
                        type='text'
                        placeholder='Department Code'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'code')}
                        value={form.code || ''}
                        style={{
                          borderColor: emptyField.includes('code') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='name'>
                        Name<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='name'
                        name='name'
                        type='text'
                        placeholder='Department Name'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'name')}
                        value={form.name || ''}
                        style={{
                          borderColor: emptyField.includes('name') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='department_type'>
                        Department Type<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='department_type'
                        name='department_type'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'department_type')
                        }
                        value={form.department_type || ''}
                        style={{
                          borderColor: emptyField.includes('department_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Type</option>
                        {departmentTypeOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor='level'>
                        Level<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='level'
                        name='level'
                        type='number'
                        placeholder='Level'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'level')
                        }
                        value={form.level || ''}
                        style={{
                          borderColor: emptyField.includes('level')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='start_date'>
                        Start Date<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='start_date'
                        name='start_date'
                        type='date'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'start_date')
                        }
                        value={
                          form.start_date
                            ? typeof form.start_date === 'string'
                              ? form.start_date.slice(0, 10)
                              : form.start_date instanceof Date
                                ? form.start_date.toISOString().slice(0, 10)
                                : ''
                            : ''
                        }
                        style={{
                          borderColor: emptyField.includes('start_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='employee_count'>
                        Employee Count<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='employee_count'
                        name='employee_count'
                        type='number'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'employee_count',
                          )
                        }
                        value={form.employee_count || ''}
                        style={{
                          borderColor: emptyField.includes('employee_count')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  {/* Column 2 */}
                  <div className='space-y-5'>
                    <div>
                      <label htmlFor='status'>
                        Status<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='status'
                        name='status'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'status')}
                        value={form.status || ''}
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
                    <div>
                      <label htmlFor='parent_department_pkid'>
                        Parent Department
                      </label>
                      <input
                        id='parent_department_pkid'
                        name='parent_department_pkid'
                        type='number'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'parent_department_pkid',
                          )
                        }
                        value={form.parent_department_pkid || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='department_head_pkid'>
                        Department Head
                      </label>
                      <input
                        id='department_head_pkid'
                        name='department_head_pkid'
                        type='number'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'department_head_pkid',
                          )
                        }
                        value={form.department_head_pkid || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='cost_center_code'>Cost Center Code</label>
                      <input
                        id='cost_center_code'
                        name='cost_center_code'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'cost_center_code')
                        }
                        value={form.cost_center_code || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='budget_code'>Budget Code</label>
                      <input
                        id='budget_code'
                        name='budget_code'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'budget_code')
                        }
                        value={form.budget_code || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='location'>Location</label>
                      <input
                        id='location'
                        name='location'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'location')
                        }
                        value={form.location || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='phone'>Phone</label>
                      <input
                        id='phone'
                        name='phone'
                        type='text'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'phone')}
                        value={form.phone || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='email'>Email</label>
                      <input
                        id='email'
                        name='email'
                        type='email'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'email')}
                        value={form.email || ''}
                      />
                    </div>
                  </div>
                  {/* Column 3 */}
                  <div className='space-y-5'>
                    <div>
                      <label htmlFor='end_date'>End Date</label>
                      <input
                        id='end_date'
                        name='end_date'
                        type='date'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'end_date')
                        }
                        value={
                          form.end_date
                            ? typeof form.end_date === 'string'
                              ? form.end_date.slice(0, 10)
                              : form.end_date instanceof Date
                                ? form.end_date.toISOString().slice(0, 10)
                                : ''
                            : ''
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='max_employee_count'>
                        Max Employee Count
                      </label>
                      <input
                        id='max_employee_count'
                        name='max_employee_count'
                        type='number'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'max_employee_count',
                          )
                        }
                        value={form.max_employee_count || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='description'>Description</label>
                      <input
                        id='description'
                        name='description'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'description')
                        }
                        value={form.description || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='responsibilities'>Responsibilities</label>
                      <input
                        id='responsibilities'
                        name='responsibilities'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'responsibilities')
                        }
                        value={form.responsibilities || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='objectives'>Objectives</label>
                      <input
                        id='objectives'
                        name='objectives'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'objectives')
                        }
                        value={form.objectives || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='notes'>Notes</label>
                      <input
                        id='notes'
                        name='notes'
                        type='text'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'notes')}
                        value={form.notes || ''}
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
export default ModalDepartment;
