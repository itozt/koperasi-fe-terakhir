import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Select from 'react-select';

import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useCreateLeaveRequest } from '@/hooks/hrm/leave_request/useCreateLeaveRequest';

import { LeaveRequestProperty } from '@/helpers/utils/hrm/leave_request';
import { leaveRequestInitialState } from '@/helpers/utils/hrm/leave_request';

interface Employee {
  pkid: number;
  fullname: string;
}

interface IModalLeaveRequestProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const leaveTypeOptions = [
  { value: 'ANNUAL', label: 'Annual' },
  { value: 'SICK', label: 'Sick' },
  { value: 'UNPAID', label: 'Unpaid' },
  { value: 'MATERNITY', label: 'Maternity' },
  { value: 'PATERNITY', label: 'Paternity' },
  { value: 'OTHER', label: 'Other' },
  { value: 'TERMINATION', label: 'Termination' },
  { value: 'RESIGNATION', label: 'Resignation' },
];
const statusOptions = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const ModalLeaveRequest = ({
  modal,
  setModal,
  refetch,
}: IModalLeaveRequestProps) => {
  const { data: listEmployee } = useGetAllEmployee();
  const { mutateAsync: createLeaveRequest } = useCreateLeaveRequest();

  const [form, setForm] = useState<LeaveRequestProperty & { reason?: string }>({
    ...leaveRequestInitialState,
    reason: '',
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const handleOnChange = (value: string | number, key: string) => {
    // For leave_type and status, cast to the correct union type
    if (key === 'leave_type') {
      setForm({
        ...form,
        leave_type: value as LeaveRequestProperty['leave_type'],
      });
    } else if (key === 'status') {
      setForm({ ...form, status: value as LeaveRequestProperty['status'] });
    } else if (key === 'employee_pkid') {
      setForm({ ...form, employee_pkid: Number(value) });
    } else {
      setForm({ ...form, [key]: value });
    }
  };

  const mandatoryValidation = () => {
    const requiredFields = [
      'employee_pkid',
      'leave_type',
      'start_date',
      'end_date',
      'status',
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

  const handleSubmit = async () => {
    if (!mandatoryValidation()) return;
    try {
      // Remove reason if empty, as it's optional
      const submitForm = { ...form };
      if (!submitForm.reason) delete submitForm.reason;
      await createLeaveRequest(submitForm);
      setModal(false);
      setForm({
        ...leaveRequestInitialState,
        reason: '',
      });
      setEmptyField([]);
      refetch();
    } catch {
      // handle error
    }
  };

  const handleCancel = () => {
    setModal(false);
    setForm({
      ...leaveRequestInitialState,
      reason: '',
    });
    setEmptyField([]);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleCancel}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3'>
                <h5 className='text-lg font-bold'>New Leave Request</h5>
                <button onClick={handleCancel} type='button'>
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
                  <div className='space-y-5'>
                    <div>
                      <label>Employee *</label>
                      <Select
                        options={
                          listEmployee
                            ? listEmployee.data.map((emp: Employee) => ({
                                value: emp.pkid,
                                label: emp.fullname,
                              }))
                            : []
                        }
                        onChange={opt =>
                          handleOnChange(opt?.value || '', 'employee_pkid')
                        }
                        value={
                          form.employee_pkid
                            ? {
                                value: form.employee_pkid,
                                label:
                                  listEmployee?.data.find(
                                    (emp: Employee) =>
                                      emp.pkid === form.employee_pkid,
                                  )?.fullname || '',
                              }
                            : null
                        }
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('employee_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>
                    <div>
                      <label>Leave Type *</label>
                      <Select
                        options={leaveTypeOptions}
                        onChange={opt =>
                          handleOnChange(opt?.value || '', 'leave_type')
                        }
                        value={
                          leaveTypeOptions.find(
                            opt => opt.value === form.leave_type,
                          ) || null
                        }
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('leave_type')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>
                    <div>
                      <label>Start Date *</label>
                      <input
                        type='date'
                        className='form-input'
                        value={form.start_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'start_date')
                        }
                        style={{
                          borderColor: emptyField.includes('start_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>End Date *</label>
                      <input
                        type='date'
                        className='form-input'
                        value={form.end_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'end_date')
                        }
                        style={{
                          borderColor: emptyField.includes('end_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Reason</label>
                      <textarea
                        className='form-input'
                        value={form.reason}
                        onChange={e => handleOnChange(e.target.value, 'reason')}
                      />
                    </div>
                    <div>
                      <label>Status *</label>
                      <Select
                        options={statusOptions}
                        onChange={opt =>
                          handleOnChange(opt?.value || '', 'status')
                        }
                        value={
                          statusOptions.find(
                            opt => opt.value === form.status,
                          ) || null
                        }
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
                  <div className='mt-8 flex items-center justify-end'>
                    <button
                      onClick={handleCancel}
                      type='button'
                      className='btn btn-outline-danger'
                    >
                      Discard
                    </button>
                    <button type='submit' className='btn btn-primary ml-4'>
                      Save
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
export default ModalLeaveRequest;
