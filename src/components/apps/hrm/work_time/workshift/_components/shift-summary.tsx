import React from 'react';

import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import { WorkShiftProperty } from '@/helpers/utils/hrm/workshift';

interface ShiftSummaryProps {
  shifts: WorkShiftProperty[];
  employees: EmployeeProperty[];
}

const ShiftSummary = ({ shifts, employees }: ShiftSummaryProps) => {
  const getShiftEmployeeCount = (shiftPkid: number | null) => {
    if (!shiftPkid) return 0;
    return employees.filter(emp => emp.work_shift_pkid === shiftPkid).length;
  };

  const totalAssignedEmployees = employees.filter(
    emp => emp.work_shift_pkid,
  ).length;
  const totalUnassignedEmployees = employees.filter(
    emp => !emp.work_shift_pkid,
  ).length;
  const activeShifts = shifts.filter(shift => shift.status === 'active').length;

  return (
    <div className='mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800'>
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        <div className='text-center'>
          <div className='text-2xl font-bold text-indigo-600 dark:text-indigo-400'>
            {shifts.length}
          </div>
          <div className='text-sm text-indigo-600 dark:text-indigo-400'>
            Total Shifts
          </div>
        </div>

        <div className='text-center'>
          <div className='text-2xl font-bold text-green-600 dark:text-green-400'>
            {activeShifts}
          </div>
          <div className='text-sm text-green-600 dark:text-green-400'>
            Active Shifts
          </div>
        </div>

        <div className='text-center'>
          <div className='text-2xl font-bold text-blue-600 dark:text-blue-400'>
            {totalAssignedEmployees}
          </div>
          <div className='text-sm text-blue-600 dark:text-blue-400'>
            Assigned Employees
          </div>
        </div>

        <div className='text-center'>
          <div className='text-2xl font-bold text-orange-600 dark:text-orange-400'>
            {totalUnassignedEmployees}
          </div>
          <div className='text-sm text-orange-600 dark:text-orange-400'>
            Unassigned Employees
          </div>
        </div>
      </div>

      {/* Shift breakdown */}
      {shifts.length > 0 && (
        <div className='mt-4 pt-4 border-t border-indigo-200 dark:border-indigo-700'>
          <h4 className='text-sm font-medium text-indigo-800 dark:text-indigo-200 mb-2'>
            Shift Assignment Breakdown:
          </h4>
          <div className='grid grid-cols-1 md:grid-cols-3 gap-2'>
            {' '}
            {shifts.slice(0, 6).map(shift => (
              <div
                key={shift.pkid}
                className='flex justify-between items-center bg-white dark:bg-gray-800 px-3 py-1 rounded text-xs'
              >
                <span className='font-medium truncate'>{shift.name}</span>
                <span className='bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 px-2 py-0.5 rounded-full ml-2'>
                  {getShiftEmployeeCount(shift.pkid || null)}
                </span>
              </div>
            ))}
            {shifts.length > 6 && (
              <div className='text-xs text-indigo-600 dark:text-indigo-400 px-3 py-1'>
                +{shifts.length - 6} more shifts...
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ShiftSummary;
