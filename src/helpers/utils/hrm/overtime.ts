export interface OvertimeProperty {
  pkid: number;
  code: string;
  day_type: string; // Use OvertimeDayType if you have a type/enum
  hour_block: number;
  employee_category: string; // Use EmployeeCategory if you have a type/enum
  calculation_type: string; // Use OvertimeCalculationType if you have a type/enum
  rate_amount?: number | null;
  calculation_formula?: string | null;
  min_duration: number;
  max_duration?: number | null;
  round_up_minutes?: number | null;
  requires_approval: boolean;
  approval_level: number;
  is_meals_provided: boolean;
  meals_allowance?: number | null;
  transport_allowance?: number | null;
  effective_date: Date | string;
  end_date?: Date | string | null;
  status: string; // Use OvertimeRateStatus if you have a type/enum
  notes?: string | null;
}

export const initialOvertimeState: OvertimeProperty = {
  pkid: 0,
  code: '',
  day_type: '',
  hour_block: 1,
  employee_category: '',
  calculation_type: '',
  rate_amount: null,
  calculation_formula: null,
  min_duration: 0,
  max_duration: null,
  round_up_minutes: null,
  requires_approval: false,
  approval_level: 1,
  is_meals_provided: false,
  meals_allowance: null,
  transport_allowance: null,
  effective_date: '',
  end_date: null,
  status: '',
  notes: null,
};
