/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PresenceWhiteProperty {
  pkid: number | null;
  employee_id: number | null;
  presence: string | null;
  date: Date | null;
  check_in: Date | null;
  check_out: Date | null;
  event_description: string | null;
}

export const presenceWhiteInitialState: PresenceWhiteProperty = {
  pkid: null,
  employee_id: null,
  presence: null,
  date: null,
  check_in: null,
  check_out: null,
  event_description: null,
};

export interface CountHourPresenceWhiteInputProperty {
  employee_id: number | null;
  month: number | null;
  year: number | null;
}

export interface CountHourPresenceWhiteOutputProperty {
  countInput: {
    workNormalHour: number;
    penaltiHours: number;
    overtimeHariKerjaHours: number;
    overtimeHariLiburHours: number;
    overtimeLiburNasionalHours: number;
  };
}

export interface CreatePresenceResult {
  created: number;
  skipped: number;
  holiday?: boolean;
  holidayType?: string;
}

export interface PresenceRowData {
  pkid: number;
  code: string;
  employee_pkid: number;
  work_shift_pkid: number;
  presence_date: string;
  presence_type: string;
  schedule_in: string;
  schedule_out: string;
  actual_in: string | null;
  actual_out: string | null;
  late_duration: number | null;
  early_out_duration: number | null;
  overtime_duration: number | null;
  work_duration: number | null;
  break_duration: number | null;
  location_in: string | null;
  location_out: string | null;
  device_in: string | null;
  device_out: string | null;
  status: string;
  verification_notes: string | null;
  is_holiday: boolean;
  holiday_type: string | null;
  approval_status: string;
  approval_notes: string | null;
  document_urls: string | null;
  is_processed_payroll: boolean;
  process_date: string | null;
  salary_slip_pkid: number | null;
  notes: string | null;
  employee: {
    pkid: number;
    name: string;
    employee_code: string;
  };
  work_shift: {
    pkid: number;
    start_time: string;
    end_time: string;
  };
}

export interface AllPresenceData {
  date: string;
  totalPresences: number;
  presences: PresenceRowData[];
}

// New types for attendance summary endpoint
export interface AttendanceSummaryResponse {
  employee_pkid: number;
  month: number;
  year: number;
  total_working_days: number;
  total_present: number;
  total_leave: number;
  total_absent: number;
  total_late: number;
  total_overtime_days: number;
  breakdown: {
    presence_by_status: Record<string, number>;
    leave_by_type: Record<string, number>;
  };
  details?: {
    presences: PresenceRowData[];
    leaves: any[];
  };
}

export interface SearchPresenceParams {
  name?: string;
  month?: number;
  year?: number;
  limit?: number;
}
