import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';
import { useCreateWorkShift } from '@/hooks/hrm/workshift/useCreateWorkShift';
import { useGetWorkShiftByPkid } from '@/hooks/hrm/workshift/useGetWorkShiftByPkid';
import { useUpdateWorkShift } from '@/hooks/hrm/workshift/useUpdateWorkShift';

import { IRootState } from '@/store';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';
import { PositionProperty } from '@/helpers/utils/hrm/position';
import {
  defaultShiftTemplates,
  shiftTypeOptions,
  workingDaysOptions,
  workShiftInitialState,
  WorkShiftProperty,
  workShiftStatusOptions,
} from '@/helpers/utils/hrm/workshift';

interface IModalWorkShiftProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
  defaultDepartmentPkid?: number | null;
}

interface Option {
  value: string | number | boolean;
  label: string;
}

interface MultiSelectOption {
  value: number;
  label: string;
}

const ModalWorkShift = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
  defaultDepartmentPkid,
}: IModalWorkShiftProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const { mutateAsync: createWorkShift } = useCreateWorkShift();
  const { mutateAsync: updateWorkShift } = useUpdateWorkShift();
  const { data: departmentData } = useGetAllDepartment();
  const { data: positionData } = useGetAllPosition();

  const [form, setForm] = useState<WorkShiftProperty>(workShiftInitialState);
  const [emptyField, setEmptyField] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(false);

  // Set default department when modal opens for new shift
  useEffect(() => {
    if (modal && !modalEdit && defaultDepartmentPkid) {
      const today = new Date().toISOString().split('T')[0];
      setForm(prev => ({
        ...prev,
        department_pkid: defaultDepartmentPkid,
        effective_date: today, // Set today as default effective date
      }));
    } else if (modal && !modalEdit && !defaultDepartmentPkid) {
      // Set default effective date even when no department is selected
      const today = new Date().toISOString().split('T')[0];
      setForm(prev => ({
        ...prev,
        effective_date: today,
      }));
    }
  }, [modal, modalEdit, defaultDepartmentPkid]);

  const {
    data: workShiftDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetWorkShiftByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (workShiftDetail && modalEdit) {
      setForm(workShiftDetail);
    }
  }, [workShiftDetail, modalEdit]);

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    key: keyof WorkShiftProperty,
  ) => {
    if (key.includes('time') && value instanceof Date) {
      const hours = String(value.getHours()).padStart(2, '0');
      const minutes = String(value.getMinutes()).padStart(2, '0');
      value = `${hours}:${minutes}:00`;
    }
    setForm({ ...form, [key]: value });
  };
  const handleSelectChange = (
    selectedOption: Option | null,
    key: keyof WorkShiftProperty,
  ) => {
    setForm({ ...form, [key]: selectedOption?.value ?? null });
  };

  const handleMultiSelectChange = (
    selectedOptions: MultiSelectOption[] | null,
    key: keyof WorkShiftProperty,
  ) => {
    const values = selectedOptions
      ? selectedOptions.map(option => option.value)
      : [];
    setForm({ ...form, [key]: values.length > 0 ? values : null });
  };

  const handleTemplateSelect = (templateKey: string) => {
    if (
      templateKey &&
      defaultShiftTemplates[templateKey as keyof typeof defaultShiftTemplates]
    ) {
      const template =
        defaultShiftTemplates[
          templateKey as keyof typeof defaultShiftTemplates
        ];

      // Auto-generate code based on department and template
      let autoCode = '';
      if (form.department_pkid) {
        const department = departmentData?.data?.find(
          (dept: DepartmentProperty) => dept.pkid === form.department_pkid,
        );
        const deptCode = department?.code || 'DEPT';
        autoCode = `${deptCode}-${templateKey.toUpperCase()}-${Date.now()
          .toString()
          .slice(-4)}`;
      } else {
        autoCode = `WS-${templateKey.toUpperCase()}-${Date.now()
          .toString()
          .slice(-4)}`;
      }

      setForm(prev => ({
        ...prev,
        ...template,
        code: autoCode, // Auto-generated code
        // Keep existing values for these fields
        pkid: prev.pkid,
        department_pkid: prev.department_pkid,
        position_pkid: prev.position_pkid,
        effective_date: prev.effective_date,
        end_date: prev.end_date,
        // Keep audit fields
        tenant: prev.tenant,
        created_by: prev.created_by,
        created_date: prev.created_date,
        created_host: prev.created_host,
        updated_by: prev.updated_by,
        updated_date: prev.updated_date,
        updated_host: prev.updated_host,
        is_deleted: prev.is_deleted,
        deleted_by: prev.deleted_by,
        deleted_date: prev.deleted_date,
        deleted_host: prev.deleted_host,
      }));
    }
  };
  const mandatoryValidation = () => {
    const requiredFields: (keyof WorkShiftProperty)[] = [
      'code',
      'name',
      'shift_type',
      'start_time',
      'end_time',
      'working_hours',
      'working_days',
      'status',
      'effective_date',
    ];
    const missing = requiredFields.filter(
      field =>
        !form[field] ||
        (Array.isArray(form[field]) && form[field]?.length === 0),
    );
    setEmptyField(missing as string[]);
    return missing.length === 0;
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      await Swal.fire({
        title: 'Oops!',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    try {
      if (modalEdit) {
        const tempForm = { ...form };
        const formAfterDeletion = deleteBaseAttributes(tempForm);
        await updateWorkShift({
          pkid: typeof pkid === 'string' ? Number(pkid) : pkid,
          data: formAfterDeletion,
        });
        setModalEdit(false);
      } else {
        await createWorkShift(form);
        setModal(false);
      }

      setForm(workShiftInitialState);
      setEmptyField([]);
      refetch();

      await Swal.fire({
        title: 'Success!',
        text: `Work shift has been ${
          modalEdit ? 'updated' : 'created'
        } successfully.`,
        icon: 'success',
      });
    } catch {
      await Swal.fire({
        title: 'Error!',
        text: 'Something went wrong',
        icon: 'error',
      });
    }
  };

  const handleCancel = () => {
    const today = new Date().toISOString().split('T')[0];

    if (modalEdit) {
      setModalEdit(false);
      setForm(workShiftInitialState);
    }
    if (modal) {
      setModal(false);
      // Reset form but keep department if specified
      setForm({
        ...workShiftInitialState,
        department_pkid: defaultDepartmentPkid,
        effective_date: today,
      });
    }
    setEmptyField([]);
  };

  const formatTimeForFlatpickr = (timeString: string | null) => {
    if (!timeString) return undefined;
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return date;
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
            <div className='panel animate__animated animate__slideInDown my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {modalEdit ? 'Edit Work Shift' : 'Add Work Shift'}
                </h5>
                <button
                  onClick={handleCancel}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='space-y-4'>
                  {/* Template Selection - Only show for new shifts */}
                  {!modalEdit && (
                    <div className='bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
                      <label
                        htmlFor='template'
                        className='text-blue-800 dark:text-blue-200 font-medium'
                      >
                        ⚡ Quick Templates (Optional)
                      </label>
                      <Select
                        id='template'
                        name='template'
                        placeholder='Choose a template to auto-fill the form with preset values'
                        options={[
                          { label: '✏️ Manual Entry (No Template)', value: '' },
                          {
                            label: '🌅 Morning Shift (8 AM - 5 PM)',
                            value: 'morning',
                          },
                          {
                            label: '🌆 Afternoon Shift (2 PM - 11 PM)',
                            value: 'afternoon',
                          },
                          {
                            label: '🌙 Night Shift (10 PM - 7 AM)',
                            value: 'night',
                          },
                        ]}
                        onChange={selectedOption =>
                          handleTemplateSelect(
                            (selectedOption?.value as string) || '',
                          )
                        }
                        className='basic-single mt-2'
                        classNamePrefix='select'
                        isClearable
                      />
                      <div className='text-xs text-blue-600 dark:text-blue-300 mt-2 bg-blue-100 dark:bg-blue-900/40 p-2 rounded'>
                        💡 <strong>Tip:</strong> Templates automatically fill in
                        working hours, break times, and other common settings.
                        You can still customize any field after selecting a
                        template.
                      </div>
                    </div>
                  )}
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='code'>
                        Code <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='code'
                        name='code'
                        type='text'
                        placeholder='Work Shift Code'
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
                        Name <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='name'
                        name='name'
                        type='text'
                        placeholder='Work Shift Name'
                        className='form-input'
                        onChange={e => handleOnChange(e.target.value, 'name')}
                        value={form.name || ''}
                        style={{
                          borderColor: emptyField.includes('name') ? 'red' : '',
                        }}
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='shift_type'>
                        Shift Type <span className='text-red-500'>*</span>
                      </label>
                      <Select
                        id='shift_type'
                        name='shift_type'
                        placeholder='Select Shift Type'
                        options={shiftTypeOptions}
                        value={
                          shiftTypeOptions.find(
                            option => option.value === form.shift_type,
                          ) || null
                        }
                        onChange={selectedOption =>
                          handleSelectChange(selectedOption, 'shift_type')
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isSearchable={false}
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('shift_type')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>

                    <div>
                      <label htmlFor='status'>
                        Status <span className='text-red-500'>*</span>
                      </label>
                      <Select
                        id='status'
                        name='status'
                        placeholder='Select Status'
                        options={workShiftStatusOptions}
                        value={
                          workShiftStatusOptions.find(
                            option => option.value === form.status,
                          ) || null
                        }
                        onChange={selectedOption =>
                          handleSelectChange(selectedOption, 'status')
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isSearchable={false}
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('status')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='start_time'>
                        Start Time <span className='text-red-500'>*</span>
                      </label>
                      <Flatpickr
                        id='start_time'
                        placeholder='Select Start Time'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={time => handleOnChange(time[0], 'start_time')}
                        value={formatTimeForFlatpickr(form.start_time)}
                        style={{
                          borderColor: emptyField.includes('start_time')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>

                    <div>
                      <label htmlFor='end_time'>
                        End Time <span className='text-red-500'>*</span>
                      </label>
                      <Flatpickr
                        id='end_time'
                        placeholder='Select End Time'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={time => handleOnChange(time[0], 'end_time')}
                        value={formatTimeForFlatpickr(form.end_time)}
                        style={{
                          borderColor: emptyField.includes('end_time')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='break_start'>Break Start Time</label>
                      <Flatpickr
                        id='break_start'
                        placeholder='Select Break Start Time'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={time =>
                          handleOnChange(time[0], 'break_start')
                        }
                        value={formatTimeForFlatpickr(form.break_start || null)}
                      />
                    </div>

                    <div>
                      <label htmlFor='break_end'>Break End Time</label>
                      <Flatpickr
                        id='break_end'
                        placeholder='Select Break End Time'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={time => handleOnChange(time[0], 'break_end')}
                        value={formatTimeForFlatpickr(form.break_end || null)}
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='working_hours'>
                        Working Hours <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='working_hours'
                        name='working_hours'
                        type='number'
                        step='0.5'
                        placeholder='Working Hours'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            parseFloat(e.target.value) || 0,
                            'working_hours',
                          )
                        }
                        value={form.working_hours || ''}
                        style={{
                          borderColor: emptyField.includes('working_hours')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>

                    <div>
                      <label htmlFor='is_next_day'>Spans Next Day</label>
                      <label className='relative h-6 w-12'>
                        <input
                          id='is_next_day'
                          type='checkbox'
                          className='custom_switch peer absolute z-10 h-full w-full cursor-pointer opacity-0'
                          checked={form.is_next_day || false}
                          onChange={e =>
                            handleOnChange(e.target.checked, 'is_next_day')
                          }
                        />
                        <span className='bg-[#ebedf2] dark:bg-dark block h-full rounded-full before:absolute before:left-1 before:bottom-1 before:h-4 before:w-4 before:rounded-full before:bg-white before:transition-all before:duration-300 peer-checked:bg-primary peer-checked:before:left-7'></span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label htmlFor='working_days'>
                      Working Days <span className='text-red-500'>*</span>
                    </label>
                    <Select
                      id='working_days'
                      name='working_days'
                      placeholder='Select Working Days'
                      options={workingDaysOptions}
                      value={
                        workingDaysOptions.filter(option =>
                          form.working_days?.includes(option.value),
                        ) || []
                      }
                      onChange={selectedOptions =>
                        handleMultiSelectChange(
                          selectedOptions as MultiSelectOption[],
                          'working_days',
                        )
                      }
                      className='basic-multi-select'
                      classNamePrefix='select'
                      isMulti
                      styles={{
                        control: provided => ({
                          ...provided,
                          borderColor: emptyField.includes('working_days')
                            ? 'red'
                            : '',
                        }),
                      }}
                    />
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='grace_period_in'>
                        Grace Period In (minutes)
                      </label>
                      <input
                        id='grace_period_in'
                        name='grace_period_in'
                        type='number'
                        placeholder='Grace Period In'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            parseInt(e.target.value) || 0,
                            'grace_period_in',
                          )
                        }
                        value={form.grace_period_in || ''}
                      />
                    </div>

                    <div>
                      <label htmlFor='grace_period_out'>
                        Grace Period Out (minutes)
                      </label>
                      <input
                        id='grace_period_out'
                        name='grace_period_out'
                        type='number'
                        placeholder='Grace Period Out'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(
                            parseInt(e.target.value) || 0,
                            'grace_period_out',
                          )
                        }
                        value={form.grace_period_out || ''}
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='overtime_before'>Overtime Before</label>
                      <Flatpickr
                        id='overtime_before'
                        placeholder='Select Overtime Before Time'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={time =>
                          handleOnChange(time[0], 'overtime_before')
                        }
                        value={formatTimeForFlatpickr(
                          form.overtime_before || null,
                        )}
                      />
                    </div>

                    <div>
                      <label htmlFor='overtime_after'>Overtime After</label>
                      <Flatpickr
                        id='overtime_after'
                        placeholder='Select Overtime After Time'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={time =>
                          handleOnChange(time[0], 'overtime_after')
                        }
                        value={formatTimeForFlatpickr(
                          form.overtime_after || null,
                        )}
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='department_pkid'>Department</label>
                      <Select
                        id='department_pkid'
                        name='department_pkid'
                        placeholder='Select Department'
                        options={
                          departmentData?.data?.map(
                            (dept: DepartmentProperty) => ({
                              value: dept.pkid,
                              label: dept.name,
                            }),
                          ) || []
                        }
                        value={
                          departmentData?.data?.find(
                            (dept: DepartmentProperty) =>
                              dept.pkid === form.department_pkid,
                          )
                            ? {
                                value: form.department_pkid ?? 0,
                                label:
                                  departmentData.data.find(
                                    (dept: DepartmentProperty) =>
                                      dept.pkid === form.department_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                        onChange={selectedOption =>
                          handleSelectChange(
                            selectedOption as Option,
                            'department_pkid',
                          )
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isClearable
                      />
                    </div>

                    <div>
                      <label htmlFor='position_pkid'>Position</label>
                      <Select
                        id='position_pkid'
                        name='position_pkid'
                        placeholder='Select Position'
                        options={
                          positionData?.data?.map((pos: PositionProperty) => ({
                            value: pos.pkid,
                            label: pos.name,
                          })) || []
                        }
                        value={
                          positionData?.data?.find(
                            (pos: PositionProperty) =>
                              pos.pkid === form.position_pkid,
                          )
                            ? {
                                value: form.position_pkid ?? 0,
                                label:
                                  positionData.data.find(
                                    (pos: PositionProperty) =>
                                      pos.pkid === form.position_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                        onChange={selectedOption =>
                          handleSelectChange(
                            selectedOption as Option,
                            'position_pkid',
                          )
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isClearable
                      />
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='effective_date'>
                        Effective Date <span className='text-red-500'>*</span>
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
                              : ''
                            : ''
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor='description'>Description</label>
                    <textarea
                      id='description'
                      name='description'
                      rows={3}
                      placeholder='Work shift description'
                      className='form-textarea'
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                      value={form.description || ''}
                    />
                  </div>

                  <div>
                    <label htmlFor='notes'>Notes</label>
                    <textarea
                      id='notes'
                      name='notes'
                      rows={2}
                      placeholder='Additional notes'
                      className='form-textarea'
                      onChange={e => handleOnChange(e.target.value, 'notes')}
                      value={form.notes || ''}
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end space-x-3'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Cancel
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
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalWorkShift;
