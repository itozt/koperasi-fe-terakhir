import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useGetDepartmentPosition } from '@/hooks/hrm/department/useGetDepartmentByPkid';
import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useGetEmployeeDepartment } from '@/hooks/hrm/employee/useGetEmployeeByPkid';
import { useCreateTransferRequest } from '@/hooks/hrm/transfer_request/useCreateTransferRequest';

import {
  transferRequestInitialState,
  TransferRequestProperty,
  transferType,
} from '@/helpers/utils/hrm/transfer_request';

interface IModalTransferRequestProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

interface EmployeeOption {
  pkid: number;
  fullname: string;
}
interface DepartmentOption {
  pkid: number;
  name: string;
}

const typeOptions = [
  { value: 'LATERAL', label: 'Lateral' },
  { value: 'PROMOTION', label: 'Promotion' },
  { value: 'DEMOTION', label: 'Demotion' },
];

const ModalTransferRequest = ({
  modal,
  setModal,
  refetch,
}: IModalTransferRequestProps) => {
  const { data: listEmployee } = useGetAllEmployee();
  const { data: listDepartment } = useGetAllDepartment();
  const { mutateAsync: createTransferRequest } = useCreateTransferRequest();

  const [form, setForm] = useState<TransferRequestProperty>({
    ...transferRequestInitialState,
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  // Fetch employee details for old department/position
  const { data: selectedEmployeeDetail } = useGetEmployeeDepartment(
    form.employee_pkid ? String(form.employee_pkid) : '',
  );
  const { data: selectedDepartmentPositions } = useGetDepartmentPosition(
    form.new_department_pkid ? String(form.new_department_pkid) : '',
  );

  const handleOnChange = (
    value: string | number,
    key: keyof TransferRequestProperty,
  ) => {
    setForm({ ...form, [key]: value });
  };

  const mandatoryValidation = () => {
    const requiredFields: (keyof TransferRequestProperty)[] = [
      'code',
      'employee_pkid',
      'type',
      'new_department_pkid',
      'new_position_pkid',
      'transfer_date',
      'requested_by_pkid',
    ];
    const missing = requiredFields.filter(field => !form[field]);
    setEmptyField(missing as string[]);
    return missing.length === 0;
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) return;
    try {
      await createTransferRequest({
        ...form,
        type: form.type as transferType,
      });
      setModal(false);
      setForm({ ...transferRequestInitialState });
      setEmptyField([]);
      refetch();
    } catch {
      Swal.fire('Error!', 'Something went wrong', 'error');
    }
  };

  const handleCancel = () => {
    setModal(false);
    setForm({ ...transferRequestInitialState });
    setEmptyField([]);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleCancel}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3'>
                <h5 className='text-lg font-bold'>New Transfer Request</h5>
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
                    <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                      <div>
                        <label>Employee *</label>
                        <Select
                          options={
                            listEmployee
                              ? listEmployee.data.map(
                                  (emp: EmployeeOption) => ({
                                    value: emp.pkid,
                                    label: emp.fullname,
                                  }),
                                )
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
                                      (emp: EmployeeOption) =>
                                        emp.pkid === Number(form.employee_pkid),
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
                        <label>Code *</label>
                        <input
                          type='text'
                          className='form-input'
                          value={form.code}
                          onChange={e => handleOnChange(e.target.value, 'code')}
                        />
                      </div>
                      <div>
                        <label>Type *</label>
                        <Select
                          options={typeOptions}
                          onChange={opt =>
                            handleOnChange(opt?.value || '', 'type')
                          }
                          value={
                            typeOptions.find(opt => opt.value === form.type) ||
                            null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('type')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Transfer Date *</label>
                        <input
                          type='date'
                          className='form-input'
                          value={form.transfer_date}
                          onChange={e =>
                            handleOnChange(e.target.value, 'transfer_date')
                          }
                        />
                      </div>
                      <div>
                        <label>Old Department</label>
                        <input
                          type='text'
                          className='form-input bg-gray-100'
                          value={
                            selectedEmployeeDetail?.position?.department
                              ?.name || ''
                          }
                          disabled
                          readOnly
                        />
                      </div>
                      <div>
                        <label>New Department *</label>
                        <Select
                          options={
                            listDepartment
                              ? listDepartment.data.map(
                                  (dept: DepartmentOption) => ({
                                    value: dept.pkid,
                                    label: dept.name,
                                  }),
                                )
                              : []
                          }
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'new_department_pkid',
                            )
                          }
                          value={
                            form.new_department_pkid
                              ? {
                                  value: form.new_department_pkid,
                                  label:
                                    listDepartment?.data.find(
                                      (dept: DepartmentOption) =>
                                        dept.pkid ===
                                        Number(form.new_department_pkid),
                                    )?.name || '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'new_department_pkid',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                      <div>
                        <label>Old Position</label>
                        <input
                          type='text'
                          className='form-input bg-gray-100'
                          value={selectedEmployeeDetail?.position?.name || ''}
                          disabled
                          readOnly
                        />
                      </div>
                      <div>
                        <label>New Position *</label>
                        <Select
                          options={
                            Array.isArray(selectedDepartmentPositions)
                              ? selectedDepartmentPositions.map(
                                  (pos: { pkid: number; name: string }) => ({
                                    value: String(pos.pkid),
                                    label: pos.name,
                                  }),
                                )
                              : []
                          }
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'new_position_pkid',
                            )
                          }
                          value={
                            form.new_position_pkid &&
                            Array.isArray(selectedDepartmentPositions)
                              ? {
                                  value: String(form.new_position_pkid),
                                  label:
                                    selectedDepartmentPositions.find(
                                      (pos: { pkid: number; name: string }) =>
                                        String(pos.pkid) ===
                                        String(form.new_position_pkid),
                                    )?.name || '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'new_position_pkid',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                          isDisabled={!form.new_department_pkid}
                        />
                      </div>
                      <div>
                        <label>Requester *</label>
                        <Select
                          options={
                            listEmployee
                              ? listEmployee.data.map(
                                  (emp: EmployeeOption) => ({
                                    value: emp.pkid,
                                    label: emp.fullname,
                                  }),
                                )
                              : []
                          }
                          onChange={opt =>
                            handleOnChange(
                              opt?.value || '',
                              'requested_by_pkid',
                            )
                          }
                          value={
                            form.requested_by_pkid
                              ? {
                                  value: form.requested_by_pkid,
                                  label:
                                    listEmployee?.data.find(
                                      (emp: EmployeeOption) =>
                                        emp.pkid ===
                                        Number(form.requested_by_pkid),
                                    )?.fullname || '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes(
                                'requested_by_pkid',
                              )
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                    </div>{' '}
                    {/* <-- Close grid container */}
                  </div>{' '}
                  {/* <-- Close space-y-5 container */}
                  <div className='flex justify-end gap-2 pt-4'>
                    <button
                      type='button'
                      className='btn btn-outline-primary'
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                    <button type='submit' className='btn btn-primary'>
                      Submit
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

export default ModalTransferRequest;
