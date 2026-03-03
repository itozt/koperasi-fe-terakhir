'use client';

import { User as IconUser, X as IconX } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export interface Employee {
  pkid: number;
  name: string;
  nik: string;
  position_name: string;
  department_name?: string;
  work_shift_details?: {
    name: string;
    start_time: string;
    end_time: string;
  };
  availability_status: 'available' | 'unavailable';
}

export interface SchedulePreview {
  date: string;
  machine_name: string;
  machine_pkid: number;
  operation_name: string;
  shift_time: string;
  required_employees: number;
  available_employees: Employee[];
  selected_employees: number[]; // Employee PKIDs
}

interface EmployeeSelectionPreviewProps {
  isOpen: boolean;
  schedules: SchedulePreview[];
  onConfirm: (schedulesWithEmployees: SchedulePreview[]) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const EmployeeSelectionPreview: React.FC<EmployeeSelectionPreviewProps> = ({
  isOpen,
  schedules,
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  const [schedulesData, setSchedulesData] =
    useState<SchedulePreview[]>(schedules);

  useEffect(() => {
    if (isOpen && schedules.length > 0) {
      setSchedulesData(schedules);
    }
  }, [isOpen, schedules]);

  const handleEmployeeToggle = (
    scheduleIndex: number,
    employeePkid: number,
  ) => {
    setSchedulesData(prev => {
      const updated = [...prev];
      const schedule = updated[scheduleIndex];

      if (schedule.selected_employees.includes(employeePkid)) {
        // Remove employee
        schedule.selected_employees = schedule.selected_employees.filter(
          id => id !== employeePkid,
        );
      } else {
        // Add employee (check limit)
        if (schedule.selected_employees.length < schedule.required_employees) {
          schedule.selected_employees = [
            ...schedule.selected_employees,
            employeePkid,
          ];
        }
      }

      return updated;
    });
  };

  const handleAutoSelect = (scheduleIndex: number) => {
    setSchedulesData(prev => {
      const updated = [...prev];
      const schedule = updated[scheduleIndex];

      // Auto-select first N available employees
      const availableEmployees = schedule.available_employees
        .filter(emp => emp.availability_status === 'available')
        .slice(0, schedule.required_employees);

      schedule.selected_employees = availableEmployees.map(emp => emp.pkid);

      return updated;
    });
  };

  const handleClearSelection = (scheduleIndex: number) => {
    setSchedulesData(prev => {
      const updated = [...prev];
      updated[scheduleIndex].selected_employees = [];
      return updated;
    });
  };

  const getScheduleSummary = () => {
    const total = schedulesData.length;
    const withEmployees = schedulesData.filter(
      s => s.selected_employees.length > 0,
    ).length;
    const fullyStaffed = schedulesData.filter(
      s => s.selected_employees.length === s.required_employees,
    ).length;

    return { total, withEmployees, fullyStaffed };
  };

  const canConfirm = () => {
    return schedulesData.every(
      s => s.selected_employees.length === s.required_employees,
    );
  };

  if (!isOpen) return null;

  const summary = getScheduleSummary();

  return (
    <div className='fixed inset-0 z-[9999] overflow-y-auto bg-black/50'>
      <div className='flex min-h-screen items-center justify-center p-4'>
        <div className='relative w-full max-w-6xl rounded-lg bg-white shadow-xl dark:bg-gray-800'>
          {/* Header */}
          <div className='flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-700'>
            <div>
              <h3 className='text-xl font-bold text-gray-900 dark:text-white'>
                📋 Select Employees for Schedules
              </h3>
              <p className='mt-1 text-sm text-gray-500 dark:text-gray-400'>
                Choose employees for each schedule. Each schedule requires{' '}
                specific number of employees.
              </p>
            </div>
            <button
              type='button'
              onClick={onCancel}
              className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            >
              <IconX className='h-6 w-6' />
            </button>
          </div>

          {/* Summary Bar */}
          <div className='bg-blue-50 p-4 dark:bg-blue-900/20'>
            <div className='grid grid-cols-3 gap-4 text-center'>
              <div>
                <div className='text-2xl font-bold text-blue-600'>
                  {summary.total}
                </div>
                <div className='text-xs text-gray-600 dark:text-gray-400'>
                  Total Schedules
                </div>
              </div>
              <div>
                <div className='text-2xl font-bold text-green-600'>
                  {summary.fullyStaffed}
                </div>
                <div className='text-xs text-gray-600 dark:text-gray-400'>
                  Fully Staffed
                </div>
              </div>
              <div>
                <div className='text-2xl font-bold text-orange-600'>
                  {summary.total - summary.fullyStaffed}
                </div>
                <div className='text-xs text-gray-600 dark:text-gray-400'>
                  Needs Employees
                </div>
              </div>
            </div>
          </div>

          {/* Schedules List */}
          <div className='max-h-[60vh] overflow-y-auto p-5'>
            <div className='space-y-6'>
              {schedulesData.map((schedule, scheduleIndex) => (
                <div
                  key={scheduleIndex}
                  className='rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900'
                >
                  {/* Schedule Header */}
                  <div className='mb-3 flex items-start justify-between'>
                    <div>
                      <h4 className='font-semibold text-gray-900 dark:text-white'>
                        📅 {schedule.date} - {schedule.operation_name}
                      </h4>
                      <div className='mt-1 flex flex-wrap gap-2 text-xs text-gray-600 dark:text-gray-400'>
                        <span>🏭 {schedule.machine_name}</span>
                        <span>⏰ {schedule.shift_time}</span>
                        <span>
                          👷 {schedule.selected_employees.length}/
                          {schedule.required_employees} assigned
                        </span>
                      </div>
                    </div>
                    <div className='flex gap-2'>
                      <button
                        type='button'
                        onClick={() => handleAutoSelect(scheduleIndex)}
                        className='btn btn-sm btn-outline-primary'
                        disabled={schedule.available_employees.length === 0}
                      >
                        Auto-Select
                      </button>
                      <button
                        type='button'
                        onClick={() => handleClearSelection(scheduleIndex)}
                        className='btn btn-sm btn-outline-danger'
                        disabled={schedule.selected_employees.length === 0}
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {/* Available Employees */}
                  {schedule.available_employees.length === 0 ? (
                    <div className='rounded-lg bg-red-50 p-4 text-center dark:bg-red-900/20'>
                      <p className='text-sm text-red-700 dark:text-red-300'>
                        ⚠️ No employees available for this time slot. Try
                        adjusting the shift time or position/department filters.
                      </p>
                    </div>
                  ) : (
                    <div className='grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-3'>
                      {schedule.available_employees.map(employee => {
                        const isSelected = schedule.selected_employees.includes(
                          employee.pkid,
                        );
                        const canSelect =
                          isSelected ||
                          schedule.selected_employees.length <
                            schedule.required_employees;

                        return (
                          <div
                            key={employee.pkid}
                            onClick={() => {
                              if (canSelect) {
                                handleEmployeeToggle(
                                  scheduleIndex,
                                  employee.pkid,
                                );
                              }
                            }}
                            className={`cursor-pointer rounded-lg border p-3 transition ${
                              isSelected
                                ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                                : canSelect
                                  ? 'border-gray-200 bg-white hover:border-blue-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-600'
                                  : 'cursor-not-allowed border-gray-200 bg-gray-100 opacity-50 dark:border-gray-700 dark:bg-gray-800'
                            }`}
                          >
                            <div className='flex items-start gap-3'>
                              <div className='flex-shrink-0'>
                                {isSelected ? (
                                  <div className='flex h-8 w-8 items-center justify-center rounded-full bg-green-500 text-white'></div>
                                ) : (
                                  <div className='flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700'>
                                    <IconUser className='h-4 w-4 text-gray-500' />
                                  </div>
                                )}
                              </div>
                              <div className='flex-1 min-w-0'>
                                <div className='font-medium text-gray-900 dark:text-white truncate'>
                                  {employee.name}
                                </div>
                                <div className='text-xs text-gray-500 dark:text-gray-400'>
                                  {employee.nik}
                                </div>
                                <div className='mt-1 text-xs text-gray-600 dark:text-gray-400'>
                                  📋 {employee.position_name}
                                </div>
                                {employee.work_shift_details && (
                                  <div className='mt-1 text-xs text-gray-500 dark:text-gray-500'>
                                    ⏰ {employee.work_shift_details.start_time}{' '}
                                    - {employee.work_shift_details.end_time}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className='flex items-center justify-between border-t border-gray-200 p-5 dark:border-gray-700'>
            <div className='text-sm text-gray-600 dark:text-gray-400'>
              {!canConfirm() && (
                <span className='text-orange-600'>
                  ⚠️ Please select employees for all schedules
                </span>
              )}
            </div>
            <div className='flex gap-3'>
              <button
                type='button'
                onClick={onCancel}
                className='btn btn-outline-danger'
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={() => onConfirm(schedulesData)}
                className='btn btn-primary'
                disabled={!canConfirm() || isLoading}
              >
                {isLoading ? (
                  <>
                    <span className='inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-l-transparent'></span>
                    Creating Schedules...
                  </>
                ) : (
                  <>Confirm & Create {summary.total} Schedules</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeSelectionPreview;
