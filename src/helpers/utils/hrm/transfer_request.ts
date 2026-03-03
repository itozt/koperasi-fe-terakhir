export type transferType = 'LATERAL' | 'PROMOTION' | 'DEMOTION';
export type TransferStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'IN_PROGRESS'
  | 'ON_HOLD';

export interface TransferRequestProperty {
  pkid?: number;
  code: string;
  employee_pkid: number | string;
  type: transferType;
  old_department_pkid?: number | string;
  new_department_pkid?: number | string;
  old_position_pkid?: number | string;
  new_position_pkid?: number | string;
  old_salaryGrade_pkid?: number | string;
  new_salaryGrade_pkid?: number | string;
  transfer_date: string; // ISO date string
  reason?: string;
  requested_by_pkid: number | string;
  approver_pkid?: number | string;
  approval_status?: TransferStatus;
}

export const transferRequestInitialState: TransferRequestProperty = {
  code: '',
  employee_pkid: 0,
  type: 'LATERAL',
  old_department_pkid: undefined,
  new_department_pkid: undefined,
  old_position_pkid: undefined,
  new_position_pkid: undefined,
  old_salaryGrade_pkid: undefined,
  new_salaryGrade_pkid: undefined,
  transfer_date: '',
  reason: '',
  requested_by_pkid: 0,
  approver_pkid: undefined,
  approval_status: 'PENDING',
};
