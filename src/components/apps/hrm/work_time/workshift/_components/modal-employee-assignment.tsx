import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { useGetEmployeesByDepartment } from '@/hooks/hrm/employee/useGetEmployeesByDepartment';
import { useUpdateEmployee } from '@/hooks/hrm/employee/useUpdateEmployee';
import { useGetAllWorkShift } from '@/hooks/hrm/workshift/useGetAllWorkShift';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';
import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';

interface EmployeeAssignmentModalProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  department: DepartmentProperty | null;
  refetch?: () => void;
}

interface EmployeeWithShift extends EmployeeProperty {
  currentShift?: WorkShiftProperty;
}

const EmployeeAssignmentModal = ({
  modal,
  setModal,
  department,
  refetch,
}: EmployeeAssignmentModalProps) => {
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [selectedShift, setSelectedShift] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { data: departmentEmployeeData } = useGetEmployeesByDepartment(
    department?.pkid || null,
  );
  const { data: workShiftData } = useGetAllWorkShift();
  const { mutateAsync: updateEmployee } = useUpdateEmployee();

  // Get employees from the new API structure
  const departmentEmployees = departmentEmployeeData?.employees || [];
  // Get available shifts for the department
  const departmentShifts =
    workShiftData?.data?.filter(
      (shift: WorkShiftProperty) =>
        shift.pkid != null &&
        (shift.department_pkid === department?.pkid || !shift.department_pkid), // Allow department-specific or general shifts
    ) || [];

  // Create employees with their current shift info
  const employeesWithShifts: EmployeeWithShift[] = departmentEmployees.map(
    (emp: EmployeeProperty) => ({
      ...emp,
      currentShift: workShiftData?.data?.find(
        (shift: WorkShiftProperty) => shift.pkid === emp.work_shift_pkid,
      ),
    }),
  );

  useEffect(() => {
    if (!modal) {
      setSelectedEmployee(null);
      setSelectedShift(null);
    }
  }, [modal]);

  const handleAssignShift = async () => {
    if (!selectedEmployee || !selectedShift) {
      await Swal.fire({
        title: 'Incomplete Selection',
        text: 'Please select both an employee and a shift.',
        icon: 'warning',
        confirmButtonText: 'OK',
      });
      return;
    }

    const employee = departmentEmployees.find(
      (emp: EmployeeProperty) => emp.pkid === selectedEmployee,
    );
    const shift = departmentShifts.find(
      (shift: WorkShiftProperty) => shift.pkid === selectedShift,
    );

    if (!employee || !shift) return;

    const result = await Swal.fire({
      title: 'Confirm Assignment',
      html: `
        <div class="text-left">
          <p><strong>Employee:</strong> ${employee.fullname}</p>
          <p><strong>Shift:</strong> ${shift.name}</p>
          <p><strong>Time:</strong> ${shift.start_time?.substring(
            0,
            5,
          )} - ${shift.end_time?.substring(0, 5)}</p>
          ${
            employee.work_shift_pkid
              ? '<p class="text-orange-600 mt-2">This will replace their current shift assignment.</p>'
              : ''
          }
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Assign Shift',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    setIsLoading(true);
    try {
      await updateEmployee({
        pkid: employee.pkid,
        data: {
          ...employee,
          work_shift_pkid: selectedShift,
        },
      });

      await Swal.fire({
        title: 'Success!',
        text: `${employee.fullname} has been assigned to ${shift.name}.`,
        icon: 'success',
        timer: 2000,
      });

      setModal(false);
      refetch?.();
    } catch {
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to assign shift to employee.',
        icon: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveShift = async (employee: EmployeeProperty) => {
    const result = await Swal.fire({
      title: 'Remove Shift Assignment',
      text: `Remove ${employee.fullname} from their current shift?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Remove Assignment',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    setIsLoading(true);
    try {
      await updateEmployee({
        pkid: employee.pkid,
        data: {
          ...employee,
          work_shift_pkid: null,
        },
      });

      await Swal.fire({
        title: 'Success!',
        text: `${employee.fullname} has been removed from shift assignment.`,
        icon: 'success',
        timer: 2000,
      });

      refetch?.();
    } catch {
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to remove shift assignment.',
        icon: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (time: string | null) => {
    if (!time) return '-';
    return time.substring(0, 5);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 bg-black/60' />
        </Transition.Child>

        <div className='fixed inset-0 z-[998] overflow-y-auto'>
          <div className='flex min-h-screen items-center justify-center px-4'>
            <div className='panel animate__animated animate__slideInDown my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Manage Employee Shift Assignments - {department?.name}
                </h5>
                <button
                  onClick={() => setModal(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>

              <div className='p-6'>
                {/* Assignment Form */}
                <div className='mb-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
                  <h6 className='text-lg font-semibold text-blue-800 dark:text-blue-200 mb-4'>
                    Assign Employee to Shift
                  </h6>

                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                    <div>
                      <label className='block text-sm font-medium mb-2'>
                        Select Employee
                      </label>
                      <Select
                        placeholder='Choose an employee...'
                        options={departmentEmployees.map(
                          (emp: EmployeeProperty) => ({
                            value: emp.pkid,
                            label: `${emp.fullname} (${emp.code})`,
                          }),
                        )}
                        value={
                          selectedEmployee
                            ? {
                                value: selectedEmployee,
                                label:
                                  departmentEmployees.find(
                                    (emp: EmployeeProperty) =>
                                      emp.pkid === selectedEmployee,
                                  )?.fullname || '',
                              }
                            : null
                        }
                        onChange={option =>
                          setSelectedEmployee(option?.value || null)
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isClearable
                      />
                    </div>

                    <div>
                      <label className='block text-sm font-medium mb-2'>
                        Select Shift
                      </label>
                      <Select
                        placeholder='Choose a shift...'
                        options={departmentShifts.map(
                          (shift: WorkShiftProperty) => ({
                            value: shift.pkid,
                            label: `${shift.name} (${formatTime(
                              shift.start_time,
                            )} - ${formatTime(shift.end_time)})`,
                          }),
                        )}
                        value={
                          selectedShift
                            ? {
                                value: selectedShift,
                                label:
                                  departmentShifts.find(
                                    (shift: WorkShiftProperty) =>
                                      shift.pkid === selectedShift,
                                  )?.name || '',
                              }
                            : null
                        }
                        onChange={option =>
                          setSelectedShift(option?.value || null)
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isClearable
                      />
                    </div>
                  </div>

                  <button
                    type='button'
                    className='btn btn-primary'
                    onClick={handleAssignShift}
                    disabled={isLoading || !selectedEmployee || !selectedShift}
                  >
                    {isLoading ? 'Assigning...' : 'Assign Shift'}
                  </button>
                </div>

                {/* Current Assignments */}
                <div>
                  <h6 className='text-lg font-semibold mb-4'>
                    Current Shift Assignments ({employeesWithShifts.length}{' '}
                    employees)
                  </h6>

                  {employeesWithShifts.length === 0 ? (
                    <div className='text-center py-8 text-gray-500'>
                      No employees found in this department.
                    </div>
                  ) : (
                    <div className='space-y-3 max-h-96 overflow-y-auto'>
                      {employeesWithShifts.map(employee => (
                        <div
                          key={employee.pkid}
                          className='flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg'
                        >
                          <div className='flex-1'>
                            <h4 className='font-medium text-gray-900 dark:text-white'>
                              {employee.fullname}
                            </h4>
                            <p className='text-sm text-gray-500'>
                              Employee Code: {employee.code}
                            </p>
                            {employee.currentShift ? (
                              <div className='mt-1'>
                                <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'>
                                  {employee.currentShift.name}
                                </span>
                                <span className='ml-2 text-sm text-gray-600 dark:text-gray-400'>
                                  {formatTime(employee.currentShift.start_time)}{' '}
                                  - {formatTime(employee.currentShift.end_time)}
                                </span>
                              </div>
                            ) : (
                              <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 mt-1'>
                                No shift assigned
                              </span>
                            )}
                          </div>

                          <div className='flex items-center space-x-2'>
                            <button
                              type='button'
                              className='btn btn-sm btn-primary'
                              onClick={() => {
                                setSelectedEmployee(employee.pkid);
                                setSelectedShift(
                                  employee.work_shift_pkid || null,
                                );
                              }}
                              disabled={isLoading}
                            >
                              {employee.currentShift ? 'Reassign' : 'Assign'}
                            </button>

                            {employee.currentShift && (
                              <button
                                type='button'
                                className='btn btn-sm btn-danger'
                                onClick={() => handleRemoveShift(employee)}
                                disabled={isLoading}
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Summary Statistics */}
                <div className='mt-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg'>
                  <h6 className='font-semibold mb-2'>Assignment Summary</h6>
                  <div className='grid grid-cols-2 md:grid-cols-4 gap-4 text-center'>
                    <div>
                      <div className='text-2xl font-bold text-blue-600'>
                        {employeesWithShifts.length}
                      </div>
                      <div className='text-sm text-gray-600 dark:text-gray-400'>
                        Total Employees
                      </div>
                    </div>
                    <div>
                      <div className='text-2xl font-bold text-green-600'>
                        {
                          employeesWithShifts.filter(emp => emp.currentShift)
                            .length
                        }
                      </div>
                      <div className='text-sm text-gray-600 dark:text-gray-400'>
                        Assigned
                      </div>
                    </div>
                    <div>
                      <div className='text-2xl font-bold text-orange-600'>
                        {
                          employeesWithShifts.filter(emp => !emp.currentShift)
                            .length
                        }
                      </div>
                      <div className='text-sm text-gray-600 dark:text-gray-400'>
                        Unassigned
                      </div>
                    </div>
                    <div>
                      <div className='text-2xl font-bold text-purple-600'>
                        {departmentShifts.length}
                      </div>
                      <div className='text-sm text-gray-600 dark:text-gray-400'>
                        Available Shifts
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className='flex items-center justify-end space-x-3 bg-gray-50 dark:bg-gray-800 px-5 py-3'>
                <button
                  type='button'
                  className='btn btn-outline-danger'
                  onClick={() => setModal(false)}
                  disabled={isLoading}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default EmployeeAssignmentModal;
