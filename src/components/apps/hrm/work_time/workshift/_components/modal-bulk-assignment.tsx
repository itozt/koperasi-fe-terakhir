import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useUpdateEmployee } from '@/hooks/hrm/employee/useUpdateEmployee';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';
import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';

interface BulkAssignmentModalProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  shifts: WorkShiftProperty[];
  refetch?: () => void;
}

const BulkAssignmentModal = ({
  modal,
  setModal,
  shifts,
  refetch,
}: BulkAssignmentModalProps) => {
  const [selectedShift, setSelectedShift] = useState<number | null>(null);
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [filterDepartment, setFilterDepartment] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { data: employeeData } = useGetAllEmployee();
  const { data: departmentData } = useGetAllDepartment();
  const { mutateAsync: updateEmployee } = useUpdateEmployee();
  const employees = employeeData?.data || [];
  const departments = departmentData?.data || [];

  // Filter employees by department if selected
  const filteredEmployees = filterDepartment
    ? employees.filter(
        (emp: EmployeeProperty) => emp.department_pkid === filterDepartment,
      )
    : employees;
  // Get unique departments with proper names
  const departmentOptions = Array.from(
    new Set(employees.map((emp: EmployeeProperty) => emp.department_pkid)),
  )
    .filter(Boolean)
    .map(deptId => {
      const department = departments.find(
        (d: DepartmentProperty) => d.pkid === deptId,
      );
      return {
        value: deptId as number,
        label: department
          ? `${department.name} (${department.code})`
          : `Department ${deptId}`,
      };
    });

  const handleBulkAssign = async () => {
    if (!selectedShift || selectedEmployees.length === 0) {
      await Swal.fire({
        title: 'Incomplete Selection',
        text: 'Please select a shift and at least one employee.',
        icon: 'warning',
        confirmButtonText: 'OK',
      });
      return;
    }

    const shift = shifts.find(s => s.pkid === selectedShift);
    if (!shift) return;

    const result = await Swal.fire({
      title: 'Confirm Bulk Assignment',
      html: `
        <div class="text-left">
          <p><strong>Shift:</strong> ${shift.name}</p>
          <p><strong>Employees:</strong> ${selectedEmployees.length} selected</p>
          <p class="text-orange-600 mt-2">This will replace any existing shift assignments for selected employees.</p>
        </div>
      `,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Assign to All',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    setIsLoading(true);
    try {
      const employeesToUpdate = employees.filter((emp: EmployeeProperty) =>
        selectedEmployees.includes(emp.pkid),
      );

      // Update all selected employees
      await Promise.all(
        employeesToUpdate.map((emp: EmployeeProperty) =>
          updateEmployee({
            pkid: emp.pkid,
            data: {
              ...emp,
              work_shift_pkid: selectedShift,
            },
          }),
        ),
      );

      await Swal.fire({
        title: 'Success!',
        text: `${selectedEmployees.length} employees have been assigned to ${shift.name}.`,
        icon: 'success',
        timer: 2000,
      });

      setModal(false);
      setSelectedEmployees([]);
      setSelectedShift(null);
      refetch?.();
    } catch {
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to assign shifts to employees.',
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
  // Create shift options with better filtering
  const getShiftOptions = () => {
    if (!shifts || shifts.length === 0) {
      return [];
    }

    // Show all shifts with valid pkid - no status filtering to ensure dropdown is populated
    const filteredShifts = shifts.filter(shift => shift.pkid != null);

    return filteredShifts.map(shift => ({
      value: shift.pkid as number,
      label: `${shift.name || 'Unnamed Shift'} (${formatTime(
        shift.start_time,
      )} - ${formatTime(shift.end_time)}) ${
        shift.status ? `[${shift.status}]` : ''
      }`,
    }));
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
                <h5 className='text-lg font-bold'>Bulk Shift Assignment</h5>
                <button
                  onClick={() => setModal(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>

              <div className='p-6'>
                {/* Filters */}
                <div className='mb-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg'>
                  <h6 className='font-semibold mb-3'>Filter & Selection</h6>

                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-4'>
                    <div>
                      <label className='block text-sm font-medium mb-2'>
                        Filter by Department (Optional)
                      </label>{' '}
                      <Select
                        placeholder='All departments...'
                        options={departmentOptions}
                        value={
                          filterDepartment
                            ? departmentOptions.find(
                                d => d.value === filterDepartment,
                              )
                            : null
                        }
                        onChange={option =>
                          setFilterDepartment(option?.value || null)
                        }
                        className='basic-single'
                        classNamePrefix='select'
                        isClearable
                      />
                    </div>{' '}
                    <div>
                      <label className='block text-sm font-medium mb-2'>
                        Select Shift <span className='text-red-500'>*</span>
                      </label>{' '}
                      {shifts.length === 0 && (
                        <div className='text-sm text-orange-600 mb-2'>
                          No shifts available. Please create some shifts first.
                        </div>
                      )}
                      {shifts.length > 0 && getShiftOptions().length === 0 && (
                        <div className='text-sm text-orange-600 mb-2'>
                          No valid shifts found (missing pkid). Total shifts:{' '}
                          {shifts.length}
                        </div>
                      )}
                      {shifts.length > 0 && getShiftOptions().length > 0 && (
                        <div className='text-sm text-green-600 mb-2'>
                          {getShiftOptions().length} shifts available for
                          assignment
                        </div>
                      )}
                      <Select
                        placeholder='Choose a shift...'
                        options={getShiftOptions()}
                        value={
                          selectedShift
                            ? {
                                value: selectedShift,
                                label:
                                  shifts.find(s => s.pkid === selectedShift)
                                    ?.name || '',
                              }
                            : null
                        }
                        onChange={option =>
                          setSelectedShift(option?.value || null)
                        }
                        className='basic-single'
                        classNamePrefix='select'
                      />
                    </div>
                  </div>
                </div>

                {/* Employee Selection */}
                <div className='mb-6'>
                  <div className='flex items-center justify-between mb-4'>
                    <h6 className='font-semibold'>
                      Select Employees ({selectedEmployees.length} selected)
                    </h6>
                    <div className='space-x-2'>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline-primary'
                        onClick={() =>
                          setSelectedEmployees(
                            filteredEmployees.map(
                              (emp: EmployeeProperty) => emp.pkid,
                            ),
                          )
                        }
                      >
                        Select All
                      </button>
                      <button
                        type='button'
                        className='btn btn-sm btn-outline-secondary'
                        onClick={() => setSelectedEmployees([])}
                      >
                        Clear All
                      </button>
                    </div>
                  </div>

                  <div className='max-h-64 overflow-y-auto space-y-2'>
                    {filteredEmployees.map((employee: EmployeeProperty) => (
                      <div
                        key={employee.pkid}
                        className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedEmployees.includes(employee.pkid)
                            ? 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800'
                            : 'bg-gray-50 border-gray-200 hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700'
                        }`}
                        onClick={() => {
                          if (selectedEmployees.includes(employee.pkid)) {
                            setSelectedEmployees(prev =>
                              prev.filter(id => id !== employee.pkid),
                            );
                          } else {
                            setSelectedEmployees(prev => [
                              ...prev,
                              employee.pkid,
                            ]);
                          }
                        }}
                      >
                        <div>
                          <h4 className='font-medium'>{employee.fullname}</h4>
                          <p className='text-sm text-gray-500'>
                            {employee.code} | Dept: {employee.department_pkid}
                          </p>
                        </div>{' '}
                        <input
                          type='checkbox'
                          checked={selectedEmployees.includes(employee.pkid)}
                          readOnly
                          className='form-checkbox'
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className='flex items-center justify-end space-x-3'>
                  <button
                    type='button'
                    className='btn btn-outline-danger'
                    onClick={() => setModal(false)}
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type='button'
                    className='btn btn-primary'
                    onClick={handleBulkAssign}
                    disabled={
                      isLoading ||
                      !selectedShift ||
                      selectedEmployees.length === 0
                    }
                  >
                    {isLoading
                      ? 'Assigning...'
                      : `Assign to ${selectedEmployees.length} Employee${
                          selectedEmployees.length !== 1 ? 's' : ''
                        }`}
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

export default BulkAssignmentModal;
