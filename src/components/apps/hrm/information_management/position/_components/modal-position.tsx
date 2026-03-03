import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useCreatePosition } from '@/hooks/hrm/position/useCreatePosition';
import { useGetPositionByPkid } from '@/hooks/hrm/position/useGetPositionByPkid';
import { useUpdatePosition } from '@/hooks/hrm/position/useUpdatePosition';
import { useGetAllSalaryGrade } from '@/hooks/hrm/salary_grade/useGetAllSalaryGrade';

import { IRootState } from '@/store';

import { positionInitialState } from '@/helpers/utils/hrm/position';

interface IModalRegisterPositionProps {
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

const positionCategoryOptions = [
  { value: 'MANAGER', label: 'Manager' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'SUPERVISOR', label: 'Supervisor' },
  { value: 'HEAD', label: 'Head' },
  { value: 'EXECUTIVE', label: 'Executive' },
  { value: 'DIRECTOR', label: 'Director' },
];

const employmentTypeOptions = [
  { value: 'PERMANENT', label: 'Permanent' },
  { value: 'CONTRACT', label: 'Contract' },
];

const statusOptions = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const ModalPosition = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterPositionProps) => {
  const { data: listDepartment } = useGetAllDepartment();
  const { data: listSalaryGrade } = useGetAllSalaryGrade();
  const { mutateAsync: createPosition } = useCreatePosition();
  const { mutateAsync: updatePosition } = useUpdatePosition();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(positionInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);

  const {
    data: positionDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetPositionByPkid(pkid);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      refetchDetail();
      setForm(positionDetail);
    }
  }, [pkid, modalEdit, positionDetail, isLoading, refetchDetail]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'pkid',
      'parent_position_pkid',
      'min_qualifications',
      'required_experience',
      'required_skills',
      'job_description',
      'responsibilities',
      'additional_allowances',
      'headcount_limit',
      'work_location',
      'work_schedule',
      'end_date',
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

  const handleOnChange = (value: string | number, key: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(positionInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(positionInitialState);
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
            setForm(positionInitialState);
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

              await updatePosition({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createPosition(form);
              setModal(false);
            }
            setForm(positionInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your position has been saved.',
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
      setForm(positionInitialState);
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
          if (modalEdit) setModalEdit(true);
          if (modal) setModal(true);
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
                  {modalEdit ? 'Edit' : 'New'} Position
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
                        placeholder='Position Code'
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
                        placeholder='Position Name'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'name')}
                        value={form.name || ''}
                        style={{
                          borderColor: emptyField.includes('name') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='department_pkid'>
                        Department<span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='department_pkid'
                        name='department_pkid'
                        placeholder='Select Department'
                        className='basic-single'
                        options={listDepartment?.data.map(
                          (item: { pkid: number; name: string }) => ({
                            value: item.pkid,
                            label: item.name,
                          }),
                        )}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPlacement='top'
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999,
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('department_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value as number,
                            'department_pkid',
                          )
                        }
                        value={
                          form.department_pkid
                            ? {
                                value: form.department_pkid,
                                label:
                                  listDepartment?.data.find(
                                    (item: { pkid: number }) =>
                                      item.pkid === form.department_pkid,
                                  )?.name || '',
                              }
                            : null
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='salary_grade_pkid'>
                        Salary Grade<span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='salary_grade_pkid'
                        name='salary_grade_pkid'
                        placeholder='Select Salary Grade'
                        className='basic-single'
                        options={listSalaryGrade?.data.map(
                          (item: { pkid: number; name: string }) => ({
                            value: item.pkid,
                            label: item.name,
                          }),
                        )}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPlacement='top'
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999,
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes(
                              'salary_grade_pkid',
                            )
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value as number,
                            'salary_grade_pkid',
                          )
                        }
                        value={
                          form.salary_grade_pkid
                            ? {
                                value: form.salary_grade_pkid,
                                label:
                                  listSalaryGrade?.data.find(
                                    (item: { pkid: number }) =>
                                      item.pkid === form.salary_grade_pkid,
                                  )?.name || '',
                              }
                            : null
                        }
                      />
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
                      <label htmlFor='position_category'>
                        Position Category<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='position_category'
                        name='position_category'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'position_category')
                        }
                        value={form.position_category || ''}
                        style={{
                          borderColor: emptyField.includes('position_category')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Category</option>
                        {positionCategoryOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {/* Column 2 */}
                  <div className='space-y-5'>
                    <div>
                      <label htmlFor='employment_type'>
                        Employment Type<span style={{ color: 'red' }}>*</span>
                      </label>
                      <select
                        id='employment_type'
                        name='employment_type'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'employment_type')
                        }
                        value={form.employment_type || ''}
                        style={{
                          borderColor: emptyField.includes('employment_type')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value=''>Select Type</option>
                        {employmentTypeOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor='parent_position_pkid'>
                        Parent Position
                      </label>
                      <input
                        id='parent_position_pkid'
                        name='parent_position_pkid'
                        type='number'
                        placeholder='Parent Position PKID'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'parent_position_pkid',
                          )
                        }
                        value={form.parent_position_pkid || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='min_qualifications'>
                        Min Qualifications
                      </label>
                      <input
                        id='min_qualifications'
                        name='min_qualifications'
                        type='text'
                        placeholder='Minimum Qualifications'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'min_qualifications')
                        }
                        value={form.min_qualifications || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='required_experience'>
                        Required Experience (years)
                      </label>
                      <input
                        id='required_experience'
                        name='required_experience'
                        type='number'
                        placeholder='Required Experience'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'required_experience',
                          )
                        }
                        value={form.required_experience || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='required_skills'>Required Skills</label>
                      <input
                        id='required_skills'
                        name='required_skills'
                        type='text'
                        placeholder='Required Skills'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'required_skills')
                        }
                        value={form.required_skills || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='job_description'>Job Description</label>
                      <input
                        id='job_description'
                        name='job_description'
                        type='text'
                        placeholder='Job Description'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'job_description')
                        }
                        value={form.job_description || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='responsibilities'>Responsibilities</label>
                      <input
                        id='responsibilities'
                        name='responsibilities'
                        type='text'
                        placeholder='Responsibilities'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'responsibilities')
                        }
                        value={form.responsibilities || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='additional_allowances'>
                        Additional Allowances
                      </label>
                      <input
                        id='additional_allowances'
                        name='additional_allowances'
                        type='text'
                        placeholder='Additional Allowances'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            e.target.value,
                            'additional_allowances',
                          )
                        }
                        value={form.additional_allowances || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='headcount_limit'>Headcount Limit</label>
                      <input
                        id='headcount_limit'
                        name='headcount_limit'
                        type='number'
                        placeholder='Headcount Limit'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'headcount_limit',
                          )
                        }
                        value={form.headcount_limit || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='current_headcount'>
                        Current Headcount<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='current_headcount'
                        name='current_headcount'
                        type='number'
                        placeholder='Current Headcount'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'current_headcount',
                          )
                        }
                        value={form.current_headcount || ''}
                        style={{
                          borderColor: emptyField.includes('current_headcount')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  {/* Column 3 */}
                  <div className='space-y-5'>
                    <div>
                      <label htmlFor='work_location'>Work Location</label>
                      <input
                        id='work_location'
                        name='work_location'
                        type='text'
                        placeholder='Work Location'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'work_location')
                        }
                        value={form.work_location || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='work_schedule'>Work Schedule</label>
                      <input
                        id='work_schedule'
                        name='work_schedule'
                        type='text'
                        placeholder='Work Schedule'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'work_schedule')
                        }
                        value={form.work_schedule || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='effective_date'>
                        Effective Date<span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='effective_date'
                        name='effective_date'
                        type='date'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'effective_date')
                        }
                        value={
                          form.effective_date
                            ? typeof form.effective_date === 'string'
                              ? form.effective_date.slice(0, 10)
                              : form.effective_date instanceof Date
                                ? form.effective_date.toISOString().slice(0, 10)
                                : ''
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
                      <label htmlFor='description'>Description</label>
                      <input
                        id='description'
                        name='description'
                        type='text'
                        placeholder='Description'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'description')
                        }
                        value={form.description || ''}
                      />
                    </div>
                    <div>
                      <label htmlFor='notes'>Notes</label>
                      <input
                        id='notes'
                        name='notes'
                        type='text'
                        placeholder='Notes'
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
export default ModalPosition;
