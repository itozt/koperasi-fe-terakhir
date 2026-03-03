// Define the interface
export interface HolidayScheduleProperty {
  date: string | null;
  code: string | null;
  pkid: number | null;
  day_type: string | null;
  holiday_name: string | null;
  is_recurring: boolean | null;
  recurring_pattern?: string | null;
  department_pkid?: number | null;
  employee_category: string | null;
  work_hour_reduction?: number | null;
  early_out_allowed: boolean | null;
  status: string | null;
  description?: string | null;
  notes?: string | null;
}

// Initial state
export const holidayScheduleInitialState: HolidayScheduleProperty = {
  date: null,
  code: null,
  pkid: null,
  day_type: null,
  holiday_name: null,
  is_recurring: false,
  recurring_pattern: null,
  department_pkid: null,
  employee_category: null,
  work_hour_reduction: null,
  early_out_allowed: false,
  status: null,
  description: null,
  notes: null,
};
