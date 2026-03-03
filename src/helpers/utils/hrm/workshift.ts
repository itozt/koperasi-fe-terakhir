import { EmployeeProperty } from './employee';

export interface WorkShiftProperty {
  pkid?: number | null;
  code: string | null;
  name: string | null;
  shift_type: string | null; // morning, evening, night
  start_time: string | null;
  end_time: string | null;
  break_start?: string | null;
  break_end?: string | null;
  working_hours: number | null;
  grace_period_in?: number | null; // in minutes
  grace_period_out?: number | null; // in minutes
  overtime_before?: string | null;
  overtime_after?: string | null;
  working_days: number[] | null; // 1-7: Monday to Sunday
  is_next_day: boolean | null;
  department_pkid?: number | null | undefined;
  position_pkid?: number | null;
  status: string | null; // active, inactive
  effective_date: string | null;
  end_date?: string | null;
  description?: string | null;
  notes?: string | null;
  // Base entity fields
  tenant?: number | null;
  created_by?: number | null;
  created_date?: string | null;
  created_host?: string | null;
  updated_by?: number | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: boolean | null;
  deleted_by?: number | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

export const workShiftInitialState: WorkShiftProperty = {
  pkid: null,
  code: null,
  name: null,
  shift_type: 'morning',
  start_time: null,
  end_time: null,
  break_start: null,
  break_end: null,
  working_hours: null,
  grace_period_in: 15,
  grace_period_out: 15,
  overtime_before: null,
  overtime_after: null,
  working_days: [1, 2, 3, 4, 5], // Monday to Friday
  is_next_day: false,
  department_pkid: null,
  position_pkid: null,
  status: 'active',
  effective_date: null,
  end_date: null,
  description: null,
  notes: null,
  tenant: null,
  created_by: null,
  created_date: null,
  created_host: null,
  updated_by: null,
  updated_date: null,
  updated_host: null,
  is_deleted: false,
  deleted_by: null,
  deleted_date: null,
  deleted_host: null,
};

export const workShiftStatusOptions = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

export const shiftTypeOptions = [
  { label: 'Morning', value: 'morning' },
  { label: 'Evening', value: 'evening' },
  { label: 'Night', value: 'night' },
];

export const workingDaysOptions = [
  { label: 'Monday', value: 1 },
  { label: 'Tuesday', value: 2 },
  { label: 'Wednesday', value: 3 },
  { label: 'Thursday', value: 4 },
  { label: 'Friday', value: 5 },
  { label: 'Saturday', value: 6 },
  { label: 'Sunday', value: 7 },
];

// Default shift templates for quick creation
export const defaultShiftTemplates = {
  morning: {
    name: 'Morning Shift',
    shift_type: 'morning',
    start_time: '08:00:00',
    end_time: '17:00:00',
    break_start: '12:00:00',
    break_end: '13:00:00',
    working_hours: 8,
    grace_period_in: 15,
    grace_period_out: 15,
    working_days: [1, 2, 3, 4, 5], // Monday to Friday
    is_next_day: false,
    status: 'active',
    description:
      'Standard morning shift from 8 AM to 5 PM with lunch break from 12 PM to 1 PM',
  },
  afternoon: {
    name: 'Afternoon Shift',
    shift_type: 'afternoon',
    start_time: '14:00:00',
    end_time: '23:00:00',
    break_start: '18:00:00',
    break_end: '19:00:00',
    working_hours: 8,
    grace_period_in: 15,
    grace_period_out: 15,
    working_days: [1, 2, 3, 4, 5], // Monday to Friday
    is_next_day: false,
    status: 'active',
    description:
      'Standard afternoon shift from 2 PM to 11 PM with dinner break from 6 PM to 7 PM',
  },
  night: {
    name: 'Night Shift',
    shift_type: 'night',
    start_time: '22:00:00',
    end_time: '07:00:00',
    break_start: '02:00:00',
    break_end: '03:00:00',
    working_hours: 8,
    grace_period_in: 15,
    grace_period_out: 15,
    working_days: [1, 2, 3, 4, 5], // Monday to Friday
    is_next_day: true,
    status: 'active',
    description:
      'Standard night shift from 10 PM to 7 AM next day with break from 2 AM to 3 AM',
  },
};

export const shiftTemplateOptions = [
  { label: 'Morning Shift (8 AM - 5 PM)', value: 'morning' },
  { label: 'Afternoon Shift (2 PM - 11 PM)', value: 'afternoon' },
  { label: 'Night Shift (10 PM - 7 AM)', value: 'night' },
];

// Utility functions for employee shift management
export const getEmployeeCountByShift = (
  employees: EmployeeProperty[],
  shiftPkid: number | null,
) => {
  if (!shiftPkid) return 0;
  return employees.filter(emp => emp.work_shift_pkid === shiftPkid).length;
};

export const getUnassignedEmployees = (employees: EmployeeProperty[]) => {
  return employees.filter(emp => !emp.work_shift_pkid);
};

export const getEmployeesByShift = (
  employees: EmployeeProperty[],
  shiftPkid: number | null,
) => {
  if (!shiftPkid) return [];
  return employees.filter(emp => emp.work_shift_pkid === shiftPkid);
};

export const getShiftStatistics = (
  shifts: WorkShiftProperty[],
  employees: EmployeeProperty[],
) => {
  return {
    totalShifts: shifts.length,
    activeShifts: shifts.filter(s => s.status === 'active').length,
    assignedEmployees: employees.filter(emp => emp.work_shift_pkid).length,
    unassignedEmployees: employees.filter(emp => !emp.work_shift_pkid).length,
    shiftsWithEmployees: shifts.filter(
      s => getEmployeeCountByShift(employees, s.pkid ?? null) > 0,
    ).length,
  };
};
