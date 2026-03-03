import { MachineProperty } from '@/helpers/utils/manufacturing/machine';
import { ManProperty } from '@/helpers/utils/manufacturing/man';
import { OperationProperty } from '@/helpers/utils/manufacturing/operation';

export interface ScheduleProperty {
  pkid?: number;
  start_date: Date | string | null;
  end_date: Date | string | null;
  job_order_detail_pkid: number | null;
  job_order_pkid?: number | null;
  machine_pkid?: number | null;
  operation_name: string | null;
  color: string | null;
  // Calendar specific fields
  id?: number;
  title?: string;
  start?: string;
  end?: string;
  className?: string;
  description?: string;
  job_order_detail?: {
    Machine: MachineProperty;
    ManSkill: ManProperty;
    Operation: OperationProperty;
  };
}

export interface CreateScheduleRequest {
  job_order_detail_pkid: number;
  machine_pkid?: number | null;
  start_date: string;
  end_date: string;
  operation_name: string;
  color?: string;
}

export interface OptimalScheduleRequest {
  job_order_detail_pkid: number;
  machine_pkid?: number;
  start_date: string;
  end_date: string;
  operation_name: string;
  required_employees_count?: number;
}

export const scheduleInitialState: ScheduleProperty = {
  start_date: null,
  end_date: null,
  job_order_detail_pkid: null,
  job_order_pkid: null,
  machine_pkid: null,
  operation_name: null,
  color: null,
};
