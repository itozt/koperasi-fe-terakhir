/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, { useState } from 'react';
import Flatpickr from 'react-flatpickr';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';
import {
  DailyScheduleTemplate,
  useGenerateWeeklySchedules,
} from '@/hooks/scheduling/manufacture_scheduling/useGenerateWeeklySchedules';
import { useGetMockMachines } from '@/hooks/scheduling/manufacture_scheduling/useGetMockMachines';
import { usePreviewWeeklySchedules } from '@/hooks/scheduling/manufacture_scheduling/usePreviewWeeklySchedules';

import EmployeeSelectionPreview, {
  SchedulePreview,
} from './employee-selection-preview';

interface WeeklyScheduleFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const DAYS_OF_WEEK = [
  { value: 1, label: 'Mon', fullLabel: 'Monday' },
  { value: 2, label: 'Tue', fullLabel: 'Tuesday' },
  { value: 3, label: 'Wed', fullLabel: 'Wednesday' },
  { value: 4, label: 'Thu', fullLabel: 'Thursday' },
  { value: 5, label: 'Fri', fullLabel: 'Friday' },
  { value: 6, label: 'Sat', fullLabel: 'Saturday' },
  { value: 0, label: 'Sun', fullLabel: 'Sunday' },
];

const WeeklyScheduleForm: React.FC<WeeklyScheduleFormProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(
    new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
  ); // +6 days
  const [workingDays, setWorkingDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri
  const [selectedMachines, setSelectedMachines] = useState<number[]>([]);
  const [shiftStartTime, setShiftStartTime] = useState('08:00');
  const [shiftEndTime, setShiftEndTime] = useState('17:00');
  const [employeeCount, setEmployeeCount] = useState(1);
  const [operationName, setOperationName] = useState('Production Run');
  const [selectedPositionId, setSelectedPositionId] = useState<
    number | undefined
  >(undefined);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<
    number | undefined
  >(undefined);

  // Preview state
  const [showPreview, setShowPreview] = useState(false);
  const [previewData, setPreviewData] = useState<SchedulePreview[]>([]);

  const { data: mockMachines, isLoading: loadingMachines } =
    useGetMockMachines();
  const { data: positions, isLoading: loadingPositions } = useGetAllPosition();
  const { data: departments, isLoading: loadingDepartments } =
    useGetAllDepartment();
  const previewMutation = usePreviewWeeklySchedules();
  const generateMutation = useGenerateWeeklySchedules();

  const handleDayToggle = (dayValue: number) => {
    setWorkingDays(prev =>
      prev.includes(dayValue)
        ? prev.filter(d => d !== dayValue)
        : [...prev, dayValue].sort((a, b) => a - b),
    );
  };

  const handleMachineToggle = (machinePkid: number) => {
    setSelectedMachines(prev =>
      prev.includes(machinePkid)
        ? prev.filter(m => m !== machinePkid)
        : [...prev, machinePkid],
    );
  };

  const calculateScheduleCount = () => {
    if (!startDate || !endDate) return 0;

    const start = new Date(startDate);
    const end = new Date(endDate);
    let count = 0;

    const currentDate = new Date(start);
    while (currentDate <= end) {
      if (workingDays.includes(currentDate.getDay())) {
        count++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return count * selectedMachines.length;
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedMachines.length === 0) {
      alert('Please select at least one machine');
      return;
    }

    if (workingDays.length === 0) {
      alert('Please select at least one working day');
      return;
    }

    const dailySchedules: DailyScheduleTemplate[] = selectedMachines.map(
      machineId => ({
        job_order_detail_pkid: 1, // Mock value
        machine_pkid: machineId,
        operation_name: operationName,
        shift_start_time: shiftStartTime,
        shift_end_time: shiftEndTime,
        required_employees_count: employeeCount,
        required_position_pkid: selectedPositionId,
        preferred_department_pkid: selectedDepartmentId,
      }),
    );

    // Step 1: Generate preview
    previewMutation.mutate(
      {
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        working_days: workingDays,
        daily_schedules: dailySchedules,
      },
      {
        onSuccess: data => {
          // Transform preview data to match component interface
          const transformedSchedules = data.schedules.map(schedule => ({
            date: schedule.date,
            machine_name: schedule.machine_name,
            machine_pkid: schedule.machine_pkid,
            operation_name: schedule.operation_name,
            shift_time: `${schedule.shift_start_time} - ${schedule.shift_end_time}`,
            required_employees: schedule.required_employees,
            available_employees: schedule.available_employees,
            selected_employees: [], // Initially empty
          }));
          setPreviewData(transformedSchedules as any);
          setShowPreview(true);
        },
      },
    );
  };

  const handleConfirmSchedules = (schedulesWithEmployees: any[]) => {
    // Step 2: Extract employee assignments
    const employee_assignments = schedulesWithEmployees.map(schedule => ({
      date: schedule.date,
      machine_pkid: schedule.machine_pkid,
      employee_pkids: schedule.selected_employees || [],
    }));

    const dailySchedules: DailyScheduleTemplate[] = selectedMachines.map(
      machineId => ({
        job_order_detail_pkid: 1, // Mock value
        machine_pkid: machineId,
        operation_name: operationName,
        shift_start_time: shiftStartTime,
        shift_end_time: shiftEndTime,
        required_employees_count: employeeCount,
        required_position_pkid: selectedPositionId,
        preferred_department_pkid: selectedDepartmentId,
      }),
    );

    // Step 3: Create schedules with pre-selected employees
    generateMutation.mutate(
      {
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        working_days: workingDays,
        daily_schedules: dailySchedules,
        employee_assignments,
      },
      {
        onSuccess: () => {
          setShowPreview(false);
          onSuccess?.();
          onClose();
        },
      },
    );
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-[999] overflow-y-auto'>
      <div className='flex min-h-screen items-center justify-center px-4'>
        <div className='fixed inset-0 bg-[black]/60' onClick={onClose}></div>

        <div className='panel relative my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
          <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
            <h5 className='text-lg font-bold'>Generate Weekly Schedules</h5>
            <button
              type='button'
              className='text-white-dark hover:text-dark'
              onClick={onClose}
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                width='20'
                height='20'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.5'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <line x1='18' y1='6' x2='6' y2='18'></line>
                <line x1='6' y1='6' x2='18' y2='18'></line>
              </svg>
            </button>
          </div>

          <div className='p-5'>
            <form onSubmit={handleSubmit} className='space-y-5'>
              {/* Date Range */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label
                    htmlFor='start_date'
                    className='mb-1 block text-sm font-medium'
                  >
                    Start Date *
                  </label>
                  <Flatpickr
                    value={startDate}
                    options={{
                      dateFormat: 'Y-m-d',
                      position: 'auto left',
                    }}
                    className='form-input'
                    onChange={([date]) => setStartDate(date)}
                  />
                </div>
                <div>
                  <label
                    htmlFor='end_date'
                    className='mb-1 block text-sm font-medium'
                  >
                    End Date *
                  </label>
                  <Flatpickr
                    value={endDate}
                    options={{
                      dateFormat: 'Y-m-d',
                      position: 'auto left',
                    }}
                    className='form-input'
                    onChange={([date]) => setEndDate(date)}
                  />
                </div>
              </div>
              {/* Working Days */}
              <div>
                <label className='mb-2 block text-sm font-medium'>
                  Working Days *
                </label>
                <div className='flex flex-wrap gap-2'>
                  {DAYS_OF_WEEK.map(day => (
                    <button
                      key={day.value}
                      type='button'
                      onClick={() => handleDayToggle(day.value)}
                      className={`rounded px-4 py-2 text-sm font-medium transition ${
                        workingDays.includes(day.value)
                          ? 'bg-primary text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                      title={day.fullLabel}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              </div>
              {/* Machines */}
              <div>
                <label className='mb-2 block text-sm font-medium'>
                  Select Machines * {loadingMachines && '(Loading...)'}
                </label>
                <div className='max-h-48 space-y-2 overflow-y-auto rounded border border-gray-300 p-3 dark:border-gray-600'>
                  {mockMachines?.map(machine => (
                    <label
                      key={machine.pkid}
                      className='flex cursor-pointer items-center gap-2 rounded p-2 hover:bg-gray-100 dark:hover:bg-gray-800'
                    >
                      <input
                        type='checkbox'
                        checked={selectedMachines.includes(machine.pkid)}
                        onChange={() => handleMachineToggle(machine.pkid)}
                        className='form-checkbox'
                      />
                      <div className='flex-1'>
                        <div className='font-medium'>{machine.name}</div>
                        <div className='text-xs text-gray-500'>
                          {machine.code} - {machine.work_center_name}
                        </div>
                      </div>
                      <span
                        className={`rounded px-2 py-1 text-xs ${
                          machine.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {machine.status}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              {/* Shift Times */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label
                    htmlFor='shift_start'
                    className='mb-1 block text-sm font-medium'
                  >
                    Shift Start Time *
                  </label>
                  <input
                    type='time'
                    id='shift_start'
                    value={shiftStartTime}
                    onChange={e => setShiftStartTime(e.target.value)}
                    className='form-input'
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor='shift_end'
                    className='mb-1 block text-sm font-medium'
                  >
                    Shift End Time *
                  </label>
                  <input
                    type='time'
                    id='shift_end'
                    value={shiftEndTime}
                    onChange={e => setShiftEndTime(e.target.value)}
                    className='form-input'
                    required
                  />
                </div>
              </div>{' '}
              {/* Operation Details */}
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label
                    htmlFor='operation_name'
                    className='mb-1 block text-sm font-medium'
                  >
                    Operation Name *
                  </label>
                  <input
                    type='text'
                    id='operation_name'
                    value={operationName}
                    onChange={e => setOperationName(e.target.value)}
                    className='form-input'
                    placeholder='e.g., Production Run'
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor='employee_count'
                    className='mb-1 block text-sm font-medium'
                  >
                    Employees Required *
                  </label>
                  <input
                    type='number'
                    id='employee_count'
                    value={employeeCount}
                    onChange={e => setEmployeeCount(Number(e.target.value))}
                    className='form-input'
                    min='1'
                    max='10'
                    required
                  />
                </div>
              </div>
              {/* Employee Assignment - Position & Department */}
              <div className='rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20'>
                <h6 className='mb-3 font-semibold text-blue-900 dark:text-blue-200'>
                  👷 Employee Assignment (HRM Integration)
                </h6>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label
                      htmlFor='position'
                      className='mb-1 block text-sm font-medium'
                    >
                      Position (Optional)
                    </label>
                    <select
                      id='position'
                      value={selectedPositionId || ''}
                      onChange={e =>
                        setSelectedPositionId(
                          e.target.value ? Number(e.target.value) : undefined,
                        )
                      }
                      className='form-select'
                      disabled={loadingPositions}
                    >
                      <option value=''>-- Any Position --</option>
                      {positions?.data?.map((position: any) => (
                        <option key={position.pkid} value={position.pkid}>
                          {position.name}
                        </option>
                      ))}
                    </select>
                    {loadingPositions && (
                      <p className='mt-1 text-xs text-gray-500'>
                        Loading positions...
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor='department'
                      className='mb-1 block text-sm font-medium'
                    >
                      Department (Optional)
                    </label>
                    <select
                      id='department'
                      value={selectedDepartmentId || ''}
                      onChange={e =>
                        setSelectedDepartmentId(
                          e.target.value ? Number(e.target.value) : undefined,
                        )
                      }
                      className='form-select'
                      disabled={loadingDepartments}
                    >
                      <option value=''>-- Any Department --</option>
                      {departments?.data?.map((department: any) => (
                        <option key={department.pkid} value={department.pkid}>
                          {department.name}
                        </option>
                      ))}
                    </select>
                    {loadingDepartments && (
                      <p className='mt-1 text-xs text-gray-500'>
                        Loading departments...
                      </p>
                    )}
                  </div>
                </div>
                <p className='mt-2 text-xs text-blue-700 dark:text-blue-300'>
                  💡 Employees will be automatically assigned based on work
                  shifts, position, and department. If no filters are selected,
                  any available employee matching the shift time will be
                  assigned.
                </p>
              </div>{' '}
              {/* Preview Summary */}
              <div className='rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20'>
                <h6 className='mb-2 font-semibold text-blue-900 dark:text-blue-200'>
                  Preview Summary
                </h6>
                <div className='space-y-1 text-sm text-blue-800 dark:text-blue-300'>
                  <p>
                    📅 <strong>Period:</strong>{' '}
                    {startDate?.toLocaleDateString()} to{' '}
                    {endDate?.toLocaleDateString()}
                  </p>
                  <p>
                    📆 <strong>Working Days:</strong>{' '}
                    {workingDays
                      .map(
                        d => DAYS_OF_WEEK.find(day => day.value === d)?.label,
                      )
                      .join(', ') || 'None selected'}
                  </p>
                  <p>
                    🏭 <strong>Machines:</strong> {selectedMachines.length}{' '}
                    selected
                  </p>
                  <p>
                    👷 <strong>Employees per schedule:</strong> {employeeCount}
                  </p>
                  {selectedPositionId && (
                    <p>
                      📋 <strong>Position Filter:</strong>{' '}
                      {
                        positions?.data?.find(
                          (p: any) => p.pkid === selectedPositionId,
                        )?.name
                      }
                    </p>
                  )}
                  {selectedDepartmentId && (
                    <p>
                      🏢 <strong>Department Filter:</strong>{' '}
                      {
                        departments?.data?.find(
                          (d: any) => d.pkid === selectedDepartmentId,
                        )?.name
                      }
                    </p>
                  )}
                  <p className='pt-2 font-bold'>
                    ✨ <strong>Total schedules to create:</strong>{' '}
                    {calculateScheduleCount()}
                  </p>
                  <p className='text-xs'>
                    💡 Each schedule will automatically assign {employeeCount}{' '}
                    employee(s) from HRM based on work shift compatibility
                  </p>
                </div>
              </div>{' '}
              {/* Buttons */}
              <div className='flex justify-end gap-3 border-t pt-4'>
                <button
                  type='button'
                  onClick={onClose}
                  className='btn btn-outline-danger'
                  disabled={
                    previewMutation.isPending || generateMutation.isPending
                  }
                >
                  Cancel
                </button>
                <button
                  type='submit'
                  className='btn btn-primary'
                  disabled={
                    previewMutation.isPending ||
                    generateMutation.isPending ||
                    selectedMachines.length === 0 ||
                    workingDays.length === 0
                  }
                >
                  {previewMutation.isPending ? (
                    <>
                      <span className='inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-l-transparent'></span>
                      Loading Preview...
                    </>
                  ) : (
                    `Preview ${calculateScheduleCount()} Schedules`
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Employee Selection Preview Modal */}
      <EmployeeSelectionPreview
        isOpen={showPreview}
        schedules={previewData}
        onConfirm={handleConfirmSchedules}
        onCancel={() => setShowPreview(false)}
        isLoading={generateMutation.isPending}
      />
    </div>
  );
};

export default WeeklyScheduleForm;
