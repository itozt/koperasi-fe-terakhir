/* eslint-disable @typescript-eslint/no-explicit-any */
export interface PresenceBlueProperty {
  pkid: number | null;
  employee_pkid: number | null;
  employee_id: number | null;
  presence: string | null;
  status: string | null;
  check_in: string | null;
  check_out: string | null;
  schedule_in: string | null;
  schedule_out: string | null;
  actual_check_in: string | null;
  actual_check_out: string | null;
  actual_in: string | null;
  actual_out: string | null;
  event_description: string | null;
  notes: string | null;
  verification_notes: string | null;
  presence_date: string | null;
  presence_type: string | null;
}

export const presenceBlueInitialState: PresenceBlueProperty = {
  pkid: null,
  employee_pkid: null,
  employee_id: null,
  presence: null,
  status: null,
  check_in: null,
  check_out: null,
  schedule_in: null,
  schedule_out: null,
  actual_check_in: null,
  actual_check_out: null,
  actual_in: null,
  actual_out: null,
  event_description: null,
  notes: null,
  verification_notes: null,
  presence_date: null,
  presence_type: null,
};

export interface CountHourPresenceBlueOutputProperty {
  bukpotOutput: {
    penalty_hour: number;
    work_hour: number;
    allPresence: PresenceBlueProperty[];
  };
}

// New types for attendance summary endpoint
export interface AttendanceSummaryBlueResponse {
  employee_pkid: number;
  month: number;
  year: number;
  total_working_days: number;
  total_present: number;
  total_leave: number;
  total_absent: number;
  work_hour: number;
  penalty_hour: number;
  breakdown: {
    presence_by_status: Record<string, number>;
    leave_by_type: Record<string, number>;
  };
  details?: {
    presences: any[];
    leaves: any[];
  };
}

export interface SearchPresenceParams {
  name?: string;
  month?: number;
  year?: number;
  limit?: number;
}
