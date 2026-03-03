export interface LeaveRequestProperty {
  employee_pkid: number | string;
  leave_type:
    | 'ANNUAL'
    | 'SICK'
    | 'UNPAID'
    | 'MATERNITY'
    | 'PATERNITY'
    | 'OTHER'
    | 'TERMINATION'
    | 'RESIGNATION';
  start_date: string; // ISO date string
  end_date: string; // ISO date string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
}

export const leaveRequestInitialState: LeaveRequestProperty = {
  employee_pkid: 0,
  leave_type: 'ANNUAL',
  start_date: '',
  end_date: '',
  status: 'PENDING',
};
