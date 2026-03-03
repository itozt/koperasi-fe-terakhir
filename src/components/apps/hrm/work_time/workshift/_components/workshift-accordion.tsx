import Tippy from '@tippyjs/react';
import {
  ChevronDown as IconCaretDown,
  Edit as IconEdit,
  Plus as IconPlus,
  Trash2 as IconTrashLines,
  User as IconUser,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import Swal from 'sweetalert2';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useDeleteWorkShift } from '@/hooks/hrm/workshift/useDeleteWorkShift';

import { setModalEdit, setPkid } from '@/store/themeConfigSlice';

import { DepartmentProperty } from '@/helpers/utils/hrm/department';
import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';

import EmployeeAssignmentModal from './modal-employee-assignment';

interface WorkShiftAccordionProps {
  data?: WorkShiftProperty[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
  onAddShift?: (departmentPkid: number) => void;
}

const WorkShiftAccordion = ({
  data = [],
  permission,
  isLoading,
  refetch,
  onAddShift,
}: WorkShiftAccordionProps) => {
  const dispatch = useDispatch();
  const [expandedDepartments, setExpandedDepartments] = useState<Set<number>>(
    new Set(),
  );
  const [employeeAssignmentModal, setEmployeeAssignmentModal] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<DepartmentProperty | null>(null);
  const { mutateAsync: deleteWorkShift } = useDeleteWorkShift();
  const { data: departmentData } = useGetAllDepartment();
  const { data: employeeData } = useGetAllEmployee();

  const departments = departmentData?.data || []; // Group workshifts by department
  const groupedShifts = useMemo(() => {
    const grouped = new Map<number | null, WorkShiftProperty[]>();

    data.forEach(shift => {
      const deptId = shift.department_pkid ?? null;
      if (!grouped.has(deptId)) {
        grouped.set(deptId, []);
      }
      grouped.get(deptId)?.push(shift);
    });

    return grouped;
  }, [data]);

  const toggleDepartment = (departmentPkid: number | null) => {
    const deptId = departmentPkid || 0;
    const newExpanded = new Set(expandedDepartments);
    if (newExpanded.has(deptId)) {
      newExpanded.delete(deptId);
    } else {
      newExpanded.add(deptId);
    }
    setExpandedDepartments(newExpanded);
  };
  const handleEdit = (shift: WorkShiftProperty) => {
    if (shift.pkid) {
      dispatch(setPkid(shift.pkid));
      dispatch(setModalEdit(true));
    }
  };

  const handleDelete = async (shift: WorkShiftProperty) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete ${shift.name}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed && shift.pkid) {
      try {
        await deleteWorkShift(shift.pkid);
        await Swal.fire('Deleted!', 'Work shift has been deleted.', 'success');
        refetch?.();
      } catch {
        await Swal.fire('Error!', 'Failed to delete work shift.', 'error');
      }
    }
  };
  const handleAddShift = (departmentPkid: number | null) => {
    if (onAddShift && departmentPkid) {
      onAddShift(departmentPkid);
    }
  };

  const handleManageEmployees = (department: DepartmentProperty) => {
    setSelectedDepartment(department);
    setEmployeeAssignmentModal(true);
  };

  const formatTime = (time: string | null) => {
    if (!time) return '-';
    return time.substring(0, 5); // Show only HH:MM
  };
  const formatWorkingDays = (days: number[] | null) => {
    if (!days || days.length === 0) return '-';
    const dayNames = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map(day => dayNames[day]).join(', ');
  };
  const getShiftEmployeeCount = (shiftPkid: number | null) => {
    if (!employeeData?.data || !shiftPkid) return 0;
    return employeeData.data.filter(
      (emp: EmployeeProperty) => emp.work_shift_pkid === shiftPkid,
    ).length;
  };

  if (isLoading) {
    return (
      <div className='panel'>
        <div className='flex items-center justify-center py-10'>
          <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary'></div>
          <span className='ml-2'>Loading work shifts...</span>
        </div>
      </div>
    );
  }

  // Get all departments that have shifts or show all departments
  const departmentsToShow = departments.length > 0 ? departments : [];

  return (
    <div className='panel'>
      {/* Statistics Summary */}
      <div className='mb-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800'>
        <div className='flex items-center justify-between'>
          <div>
            <h3 className='text-lg font-semibold text-blue-800 dark:text-blue-200'>
              Work Shifts Overview
            </h3>
            <p className='text-sm text-blue-600 dark:text-blue-300'>
              Total: <span className='font-bold'>{data.length}</span> shifts
              across <span className='font-bold'>{departments.length}</span>{' '}
              departments
            </p>
          </div>
          <div className='text-right'>
            <div className='text-2xl font-bold text-blue-800 dark:text-blue-200'>
              {data.length}
            </div>
            <div className='text-xs text-blue-600 dark:text-blue-300'>
              Active Shifts
            </div>
          </div>
        </div>
      </div>

      <div className='space-y-4'>
        {departmentsToShow.map((department: DepartmentProperty) => {
          const departmentShifts = groupedShifts.get(department.pkid) || [];
          const isExpanded = expandedDepartments.has(department.pkid);

          return (
            <div
              key={department.pkid}
              className='border border-gray-200 rounded-lg dark:border-gray-700'
            >
              {/* Department Header */}
              <div
                className='flex items-center justify-between p-4 cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg'
                onClick={() => toggleDepartment(department.pkid)}
              >
                <div className='flex items-center space-x-3'>
                  <IconCaretDown
                    className={`h-5 w-5 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                  <h3 className='text-lg font-semibold'>{department.name}</h3>
                  <span className='text-sm text-gray-500'>
                    ({departmentShifts.length} shift
                    {departmentShifts.length !== 1 ? 's' : ''})
                  </span>
                </div>{' '}
                <div className='flex items-center space-x-2'>
                  {departmentShifts.length > 0 && (
                    <Tippy content='Manage Employee Assignments'>
                      <button
                        type='button'
                        className='btn btn-sm btn-secondary'
                        onClick={e => {
                          e.stopPropagation();
                          handleManageEmployees(department);
                        }}
                      >
                        <IconUser className='h-4 w-4' />
                      </button>
                    </Tippy>
                  )}
                  {permission?.includes('C') && (
                    <Tippy content='Add New Shift'>
                      <button
                        type='button'
                        className='btn btn-sm btn-primary'
                        onClick={e => {
                          e.stopPropagation();
                          handleAddShift(department.pkid);
                        }}
                      >
                        <IconPlus className='h-4 w-4' />
                      </button>
                    </Tippy>
                  )}
                </div>
              </div>

              {/* Department Shifts */}
              {isExpanded && (
                <div className='border-t border-gray-200 dark:border-gray-700'>
                  {departmentShifts.length === 0 ? (
                    <div className='p-8 text-center text-gray-500'>
                      <p>No work shifts found for this department.</p>
                      {permission?.includes('C') && (
                        <button
                          type='button'
                          className='btn btn-primary mt-4'
                          onClick={() => handleAddShift(department.pkid)}
                        >
                          <IconPlus className='h-4 w-4 mr-2' />
                          Add First Shift
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className='divide-y divide-gray-200 dark:divide-gray-700'>
                      {departmentShifts.map(shift => (
                        <div
                          key={shift.pkid}
                          className='p-4 hover:bg-gray-50 dark:hover:bg-gray-800'
                        >
                          <div className='flex items-center justify-between'>
                            <div className='flex-1 grid grid-cols-1 md:grid-cols-4 gap-4'>
                              {' '}
                              {/* Shift Info */}
                              <div>
                                <h4 className='font-medium text-gray-900 dark:text-white'>
                                  {shift.name}
                                </h4>
                                <p className='text-sm text-gray-500'>
                                  {shift.code}
                                </p>
                                <div className='flex items-center space-x-2 mt-1'>
                                  <span
                                    className={`inline-block px-2 py-1 text-xs rounded-full ${
                                      shift.status === 'active'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                                    }`}
                                  >
                                    {shift.status}
                                  </span>{' '}
                                  <span className='inline-block px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'>
                                    {getShiftEmployeeCount(shift.pkid || null)}{' '}
                                    employees
                                  </span>
                                </div>
                              </div>
                              {/* Time Info */}
                              <div>
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  <span className='font-medium'>Time:</span>{' '}
                                  {formatTime(shift.start_time)} -{' '}
                                  {formatTime(shift.end_time)}
                                  {shift.is_next_day && (
                                    <span className='text-orange-600 ml-1'>
                                      (Next day)
                                    </span>
                                  )}
                                </p>
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  <span className='font-medium'>Type:</span>{' '}
                                  {shift.shift_type}
                                </p>
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  <span className='font-medium'>Hours:</span>{' '}
                                  {shift.working_hours}h
                                </p>
                              </div>
                              {/* Working Days */}
                              <div>
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  <span className='font-medium'>Days:</span>{' '}
                                  {formatWorkingDays(shift.working_days)}
                                </p>
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  <span className='font-medium'>
                                    Effective:
                                  </span>{' '}
                                  {shift.effective_date || '-'}
                                </p>
                              </div>
                              {/* Break Info */}
                              <div>
                                {shift.break_start && shift.break_end && (
                                  <p className='text-sm text-gray-600 dark:text-gray-400'>
                                    <span className='font-medium'>Break:</span>{' '}
                                    {formatTime(shift.break_start)} -{' '}
                                    {formatTime(shift.break_end)}
                                  </p>
                                )}
                                <p className='text-sm text-gray-600 dark:text-gray-400'>
                                  <span className='font-medium'>Grace:</span>{' '}
                                  {shift.grace_period_in || 0}min in,{' '}
                                  {shift.grace_period_out || 0}min out
                                </p>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className='flex items-center space-x-2 ml-4'>
                              {permission?.includes('U') && (
                                <Tippy content='Edit'>
                                  <button
                                    type='button'
                                    className='text-blue-600 hover:text-blue-800'
                                    onClick={() => handleEdit(shift)}
                                  >
                                    <IconEdit className='h-4 w-4' />
                                  </button>
                                </Tippy>
                              )}
                              {permission?.includes('D') && (
                                <Tippy content='Delete'>
                                  <button
                                    type='button'
                                    className='text-red-600 hover:text-red-800'
                                    onClick={() => handleDelete(shift)}
                                  >
                                    <IconTrashLines className='h-4 w-4' />
                                  </button>
                                </Tippy>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {/* Unassigned Shifts (if any) */}
        {groupedShifts.has(null) && (
          <div className='border border-gray-200 rounded-lg dark:border-gray-700'>
            <div
              className='flex items-center justify-between p-4 cursor-pointer bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-t-lg'
              onClick={() => toggleDepartment(null)}
            >
              <div className='flex items-center space-x-3'>
                <IconCaretDown
                  className={`h-5 w-5 transition-transform duration-200 ${
                    expandedDepartments.has(0) ? 'rotate-180' : ''
                  }`}
                />
                <h3 className='text-lg font-semibold'>Unassigned Department</h3>
                <span className='text-sm text-gray-500'>
                  ({groupedShifts.get(null)?.length || 0} shifts)
                </span>
              </div>
            </div>

            {expandedDepartments.has(0) && (
              <div className='border-t border-gray-200 dark:border-gray-700'>
                <div className='divide-y divide-gray-200 dark:divide-gray-700'>
                  {groupedShifts.get(null)?.map(shift => (
                    <div
                      key={shift.pkid}
                      className='p-4 hover:bg-gray-50 dark:hover:bg-gray-800'
                    >
                      {/* Same shift display as above */}
                      <div className='flex items-center justify-between'>
                        <div className='flex-1'>
                          <h4 className='font-medium text-gray-900 dark:text-white'>
                            {shift.name}
                          </h4>
                          <p className='text-sm text-gray-500'>
                            {shift.code} | {shift.shift_type} |{' '}
                            {formatTime(shift.start_time)} -{' '}
                            {formatTime(shift.end_time)}
                          </p>
                        </div>
                        <div className='flex items-center space-x-2'>
                          {permission?.includes('U') && (
                            <Tippy content='Edit'>
                              <button
                                type='button'
                                className='text-blue-600 hover:text-blue-800'
                                onClick={() => handleEdit(shift)}
                              >
                                <IconEdit className='h-4 w-4' />
                              </button>
                            </Tippy>
                          )}
                          {permission?.includes('D') && (
                            <Tippy content='Delete'>
                              <button
                                type='button'
                                className='text-red-600 hover:text-red-800'
                                onClick={() => handleDelete(shift)}
                              >
                                <IconTrashLines className='h-4 w-4' />
                              </button>
                            </Tippy>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}{' '}
        {data.length === 0 && !isLoading && (
          <div className='text-center py-10'>
            <p className='text-gray-500'>No work shifts found.</p>
          </div>
        )}
      </div>

      {/* Employee Assignment Modal */}
      <EmployeeAssignmentModal
        modal={employeeAssignmentModal}
        setModal={setEmployeeAssignmentModal}
        department={selectedDepartment}
        refetch={refetch}
      />
    </div>
  );
};

export default WorkShiftAccordion;
