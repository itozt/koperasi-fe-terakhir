import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateEmployee } from '@/hooks/hrm/employee/useCreateEmployee';
import { useGetEmployeeByPkid } from '@/hooks/hrm/employee/useGetEmployeeByPkid';
import { useUpdateEmployee } from '@/hooks/hrm/employee/useUpdateEmployee';
import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';
import { useGetAllRecruitmentRequest } from '@/hooks/hrm/recruitment_request/useGetAllRecruitmentRequest';

import { IRootState } from '@/store';

import country from '@/constant/country';
import {
  educationLevelOptions,
  EmployeeCategory,
  employeeCategoryOptions,
  employeeInitialState,
  employeeStatusOptions,
  employmentStatusOptions,
  genderOptions,
  hiringTypeOptions,
  maritalStatusOptions,
  ptkpStatusOptions,
  taxCalculationMethodOptions,
  taxStatusOptions,
} from '@/helpers/utils/hrm/employee';

interface IModalEmployeeProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalEmployee = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalEmployeeProps) => {
  const { mutateAsync: createEmployee } = useCreateEmployee();
  const { mutateAsync: updateEmployee } = useUpdateEmployee();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState({
    ...employeeInitialState,
    code: '',
    hiring_type: 'RECRUITMENT',
    employee_category: EmployeeCategory.WHITE_COLLAR,
    tax_calculation_method: 'GROSS',
    marital_status: 'SINGLE',
    years_of_service: 0,
    tax_status: 'REGISTERED',
    ptkp_status: 'PENDING',
    employment_status: 'PERMANENT',
    employee_status: 'ACTIVE',
    gender: 'MALE',
    education_level: 'S1',
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { data: listRecruitmentRequest } = useGetAllRecruitmentRequest();
  const { data: listPosition } = useGetAllPosition();

  const {
    data: employeeDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetEmployeeByPkid(pkid);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      refetchDetail();
      if (employeeDetail) {
        setForm({ ...employeeInitialState, ...employeeDetail });
      }
    }
  }, [pkid, modalEdit, employeeDetail, isLoading, refetchDetail]);
  const mandatoryValidation = () => {
    const requiredFields = [
      'fullname',
      'gender',
      'email',
      'phone',
      'address',
      'city',
      'province',
      'country',
      'nik',
      'education_level',
      'employment_status',
      'employee_status',
      'join_date',
      'position_pkid',
      'code',
      'hiring_type',
      'employee_category',
      'tax_calculation_method',
      'marital_status',
      'years_of_service',
      'tax_status',
      'ptkp_status',
    ];
    const missing = requiredFields.filter(
      field =>
        form[field as keyof typeof form] === '' ||
        form[field as keyof typeof form] === null ||
        form[field as keyof typeof form] === undefined,
    );
    setEmptyField(missing);
    return missing.length === 0;
  };

  const handleOnChange = (value: string | number | Date, key: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(employeeInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm({
        ...employeeInitialState,
        code: '',
        hiring_type: 'RECRUITMENT',
        employee_category: EmployeeCategory.WHITE_COLLAR,
        tax_calculation_method: 'GROSS',
        marital_status: 'SINGLE',
        years_of_service: 0,
        tax_status: 'REGISTERED',
        ptkp_status: 'PENDING',
        employment_status: 'PERMANENT',
        employee_status: 'ACTIVE',
        gender: 'MALE',
        education_level: 'S1',
      });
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
            setForm({
              ...employeeInitialState,
              code: '',
              hiring_type: 'RECRUITMENT',
              employee_category: EmployeeCategory.WHITE_COLLAR,
              tax_calculation_method: 'GROSS',
              marital_status: 'SINGLE',
              years_of_service: 0,
              tax_status: 'REGISTERED',
              ptkp_status: 'PENDING',
              employment_status: 'PERMANENT',
              employee_status: 'ACTIVE',
              gender: 'MALE',
              education_level: 'S1',
            });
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
      return;
    }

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
            await updateEmployee({
              pkid: typeof pkid === 'string' ? Number(pkid) : pkid,
              data: formAfterDeletion,
            });
            setModalEdit(false);
          } else {
            await createEmployee({
              ...form,
            });
            setModal(false);
          }
          setForm({
            ...employeeInitialState,
            code: '',
            hiring_type: 'RECRUITMENT',
            employee_category: EmployeeCategory.WHITE_COLLAR,
            tax_calculation_method: 'GROSS',
            marital_status: 'SINGLE',
            years_of_service: 0,
            tax_status: 'REGISTERED',
            ptkp_status: 'PENDING',
            employment_status: 'PERMANENT',
            employee_status: 'ACTIVE',
            gender: 'MALE',
            education_level: 'S1',
          });
          setEmptyField([]);
          Swal.fire(
            'Saved!',
            `Your employee has been ${modalEdit ? 'updated' : 'saved'}.`,
            'success',
          ).then(() => {
            refetch();
          });
        } catch {
          await Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm({
        ...employeeInitialState,
        code: '',
        hiring_type: 'RECRUITMENT',
        employee_category: EmployeeCategory.WHITE_COLLAR,
        tax_calculation_method: 'GROSS',
        marital_status: 'SINGLE',
        years_of_service: 0,
        tax_status: 'REGISTERED',
        ptkp_status: 'PENDING',
        employment_status: 'PERMANENT',
        employee_status: 'ACTIVE',
        gender: 'MALE',
        education_level: 'S1',
      });
    }
    if (modal) {
      setModal(false);
    }
  };
  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={() => setModal(true)}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {modalEdit ? 'Edit Employee' : 'New Employee'}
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
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                >
                  <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
                    {/* Column 1 */}
                    <div className='space-y-5'>
                      <div>
                        <label>Full Name *</label>
                        <input
                          className='form-input'
                          value={form.fullname || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'fullname')
                          }
                          style={{
                            borderColor: emptyField.includes('fullname')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Gender *</label>
                        <Select
                          options={genderOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'gender')
                          }
                          value={
                            form.gender
                              ? genderOptions.find(
                                  opt => opt.value === form.gender,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('gender')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Email *</label>
                        <input
                          className='form-input'
                          value={form.email || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'email')
                          }
                          style={{
                            borderColor: emptyField.includes('email')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Phone *</label>
                        <input
                          className='form-input'
                          value={form.phone || ''}
                          onChange={e =>
                            handleOnChange(e.target.value, 'phone')
                          }
                          style={{
                            borderColor: emptyField.includes('phone')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Recruitment Request</label>
                        <Select
                          isClearable
                          options={
                            listRecruitmentRequest?.data
                              .filter(
                                (item: { status?: string }) =>
                                  item.status === 'IN_PROGRESS',
                              )
                              .map(
                                (item: {
                                  pkid: number;
                                  code: string;
                                  position?: { name?: string };
                                }) => ({
                                  value: item.pkid,
                                  label: `${item.code} - ${
                                    item.position?.name || ''
                                  }`,
                                }),
                              ) || []
                          }
                          onChange={opt =>
                            handleOnChange(
                              opt?.value ?? '',
                              'recruitment_request_pkid',
                            )
                          }
                          value={
                            form.recruitment_request_pkid
                              ? listRecruitmentRequest?.data
                                  .filter(
                                    (item: { status?: string }) =>
                                      item.status === 'IN_PROGRESS',
                                  )
                                  .map(
                                    (item: {
                                      pkid: number;
                                      code: string;
                                      position?: { name?: string };
                                    }) => ({
                                      value: item.pkid,
                                      label: `${item.code} - ${
                                        item.position?.name || ''
                                      }`,
                                    }),
                                  )
                                  .find(
                                    (opt: {
                                      value: number | null | undefined;
                                    }) =>
                                      opt.value ===
                                      form.recruitment_request_pkid,
                                  )
                              : null
                          }
                        />
                      </div>
                      <div>
                        <label>Hiring Type *</label>
                        <Select
                          options={hiringTypeOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'hiring_type')
                          }
                          value={
                            form.hiring_type
                              ? hiringTypeOptions.find(
                                  opt => opt.value === form.hiring_type,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('hiring_type')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Employee Category *</label>
                        <Select
                          options={employeeCategoryOptions}
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'employee_category',
                            )
                          }
                          value={
                            form.employee_category
                              ? employeeCategoryOptions.find(
                                  opt => opt.value === form.employee_category,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'employee_category',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Position *</label>
                        <Select
                          options={
                            listPosition?.data.map(
                              (item: { pkid: number; name: string }) => ({
                                value: item.pkid,
                                label: item.name,
                              }),
                            ) || []
                          }
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'position_pkid')
                          }
                          value={
                            form.position_pkid
                              ? listPosition?.data
                                  .map(
                                    (item: { pkid: number; name: string }) => ({
                                      value: item.pkid,
                                      label: item.name,
                                    }),
                                  )
                                  .find(
                                    (opt: {
                                      value: number | null | undefined;
                                    }) => opt.value === form.position_pkid,
                                  )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('position_pkid')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                    </div>
                    {/* Column 2 */}
                    <div className='space-y-5'>
                      <div>
                        <label>Address *</label>
                        <input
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
                        <label>City *</label>
                        <input
                          className='form-input'
                          value={form.city || ''}
                          onChange={e => handleOnChange(e.target.value, 'city')}
                          style={{
                            borderColor: emptyField.includes('city')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Province *</label>
                        <input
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
                        <label>Country *</label>
                        <Select
                          options={country.map(item => ({
                            value: item.code,
                            label: item.name,
                          }))}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'country')
                          }
                          value={
                            form.country
                              ? country
                                  .map(item => ({
                                    value: item.code,
                                    label: item.name,
                                  }))
                                  .find(opt => opt.value === form.country)
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('country')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>NIK *</label>
                        <input
                          className='form-input'
                          value={form.nik || ''}
                          onChange={e => handleOnChange(e.target.value, 'nik')}
                          style={{
                            borderColor: emptyField.includes('nik')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Education Level *</label>
                        <Select
                          options={educationLevelOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'education_level')
                          }
                          value={
                            form.education_level
                              ? educationLevelOptions.find(
                                  opt => opt.value === form.education_level,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'education_level',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Employment Status *</label>
                        <Select
                          options={employmentStatusOptions}
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'employment_status',
                            )
                          }
                          value={
                            form.employment_status
                              ? employmentStatusOptions.find(
                                  opt => opt.value === form.employment_status,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'employment_status',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                    </div>
                    {/* Column 3 */}
                    <div className='space-y-5'>
                      <div>
                        <label>Employee Status *</label>
                        <Select
                          options={employeeStatusOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'employee_status')
                          }
                          value={
                            form.employee_status
                              ? employeeStatusOptions.find(
                                  opt => opt.value === form.employee_status,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'employee_status',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Code *</label>
                        <input
                          className='form-input'
                          value={form.code || ''}
                          onChange={e => handleOnChange(e.target.value, 'code')}
                          style={{
                            borderColor: emptyField.includes('code')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Tax Calculation Method *</label>
                        <Select
                          options={taxCalculationMethodOptions}
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'tax_calculation_method',
                            )
                          }
                          value={
                            form.tax_calculation_method
                              ? taxCalculationMethodOptions.find(
                                  opt =>
                                    opt.value === form.tax_calculation_method,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'tax_calculation_method',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Marital Status *</label>
                        <Select
                          options={maritalStatusOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'marital_status')
                          }
                          value={
                            form.marital_status
                              ? maritalStatusOptions.find(
                                  opt => opt.value === form.marital_status,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('marital_status')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Years of Service *</label>
                        <input
                          type='number'
                          className='form-input'
                          value={form.years_of_service || 0}
                          onChange={e =>
                            handleOnChange(
                              Number(e.target.value),
                              'years_of_service',
                            )
                          }
                          style={{
                            borderColor: emptyField.includes('years_of_service')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Tax Status *</label>
                        <Select
                          options={taxStatusOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'tax_status')
                          }
                          value={
                            form.tax_status
                              ? taxStatusOptions.find(
                                  opt => opt.value === form.tax_status,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('tax_status')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>PTKP Status *</label>
                        <Select
                          options={ptkpStatusOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'ptkp_status')
                          }
                          value={
                            form.ptkp_status
                              ? ptkpStatusOptions.find(
                                  opt => opt.value === form.ptkp_status,
                                )
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('ptkp_status')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Join Date *</label>
                        <Flatpickr
                          className='form-input'
                          value={form.join_date || ''}
                          onChange={date =>
                            handleOnChange(date[0], 'join_date')
                          }
                          options={{
                            dateFormat: 'Y-m-d',
                          }}
                          style={{
                            borderColor: emptyField.includes('join_date')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                    </div>
                  </div>{' '}
                  <div className='mt-8 flex items-center justify-end'>
                    <button
                      onClick={handleCancel}
                      type='button'
                      className='btn btn-outline-danger'
                    >
                      Cancel
                    </button>
                    <button type='submit' className='btn btn-primary ml-4'>
                      {modalEdit ? 'Update' : 'Save'}
                    </button>
                  </div>
                </form>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalEmployee;
