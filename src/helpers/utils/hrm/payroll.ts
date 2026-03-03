// Employee Category Enum
export type EmployeeCategory =
  | 'WHITE_COLLAR'
  | 'BLUE_COLLAR'
  | 'MANAGEMENT'
  | 'EXECUTIVE';
export interface WhiteCollarSummary {
  pkid: number;
  code: string;
  employee_pkid: number;
  period_month: number;
  period_year: number;
  start_date: string;
  end_date: string;
  base_salary: number;
  position_allowance: number;
  family_allowance: number;
  overtime_pay: number;
  performance_bonus: number;
  attendance_bonus: number;
  absence_penalty: number;
  late_penalty: number;
  other_penalty: number;
  tax_base_amount: number;
  tax_rate: number;
  tax_method: string;
  tax_allowance: number;
  income_tax_amount: number;
  is_tax_returned: boolean;
  personal_insurance: number;
  health_insurance_employee: number;
  health_insurance_company: number;
  social_security_jht_employee: number;
  social_security_jht_company: number;
  social_security_jp_employee: number;
  social_security_jp_company: number;
  social_security_jkk: number;
  social_security_jkm: number;
  charity_amount: number;
  other_allowance: number;
  other_deduction: number;
  gross_salary: number;
  total_deduction: number;
  net_salary: number;
  payment_status: string;
  payment_date: string | null;
  payment_method: string | null;
  payment_reference: string | null;
  journal_status: string;
  notes: string;
  tenant_id: number | null;
  created_by: number | null;
  created_date: string;
  created_host: string | null;
  updated_by: number | null;
  updated_date: string;
  updated_host: string | null;
  is_deleted: boolean | null;
  deleted_by: number | null;
  deleted_date: string | null;
  deleted_host: string | null;
  Employee?: {
    pkid: number;
    fullname: string;
    nik: string;
    code: string;
    email: string;
  };
}

// Employee Filter Interface
export interface EmployeeFilter {
  category: EmployeeCategory | 'ALL';
  department_pkid?: number;
  position_pkid?: number;
}

// Base Salary Slip Form - Common Fields
export interface BaseSalarySlipForm {
  employee_pkid: number;
  period_month: number;
  period_year: number;
  start_date: Date;
  end_date: Date;
  performance_bonus?: number;
  attendance_bonus?: number;
  additional_allowances?: number;
  additional_deductions?: number;
  notes?: string;
}

// White Collar Specific Fields
export interface WhiteCollarFields {
  monthly_salary: number; // from salary grade
  working_days: number; // default 22
  absent_days: number; // affects penalty calculation
  late_days: number; // for late penalties
  overtime_hours?: number; // optional overtime
}

// Blue Collar Specific Fields
export interface BlueCollarFields {
  hourly_rate: number; // from salary grade
  total_hours_worked: number; // actual hours worked
  regular_hours: number; // up to standard working hours
  overtime_hours: number; // hours beyond regular
  overtime_breakdown?: {
    first_2_hours: number; // 1.5x rate
    beyond_2_hours: number; // 2x rate
  };
}

// Combined Salary Slip Form
export interface SalarySlipForm extends BaseSalarySlipForm {
  white_collar?: WhiteCollarFields;
  blue_collar?: BlueCollarFields;
}

// Create Salary Slip Input DTO
export interface CreateSalarySlipInputDTO extends SalarySlipForm {
  employee_category: EmployeeCategory;
}

// Batch Creation Input
export interface GenerateSalarySlipBatchInputDTO {
  period_month: number;
  period_year: number;
  employee_pkids?: number[]; // If not provided, generate for all active employees
  include_processed?: boolean; // Whether to regenerate already processed slips
  employee_category: EmployeeCategory; // required for backend routing (e.g., BLUE_COLLAR)
}

// raw response
export interface SalarySlipBackendResponse {
  pkid: number;
  code: string;
  employee_pkid: number;
  period_month: number;
  period_year: number;
  start_date: string;
  end_date: string;
  base_salary: string;
  position_allowance: string;
  family_allowance: string;
  overtime_pay: string;
  performance_bonus: string;
  attendance_bonus: string;
  absence_penalty: string;
  late_penalty: string;
  other_penalty: string;
  tax_base_amount: string;
  tax_rate: string;
  tax_method: string;
  tax_allowance: string;
  income_tax_amount: string;
  is_tax_returned: boolean;
  personal_insurance: string;
  health_insurance_employee: string;
  health_insurance_company: string;
  social_security_jht_employee: string;
  social_security_jht_company: string;
  social_security_jp_employee: string;
  social_security_jp_company: string;
  social_security_jkk: string;
  social_security_jkm: string;
  charity_amount: string;
  other_allowance: string;
  other_deduction: string;
  gross_salary: string;
  total_deduction: string;
  net_salary: string;
  payment_status: string;
  payment_date: string | null;
  payment_method: string | null;
  payment_reference: string | null;
  journal_status: string;
  notes: string;
  tenant_id: string | null;
  created_by: string | null;
  created_date: string;
  created_host: string | null;
  updated_by: string | null;
  updated_date: string;
  updated_host: string | null;
  is_deleted: boolean | null;
  deleted_by: string | null;
  deleted_date: string | null;
  deleted_host: string | null;
}

// List View
export interface WhiteCollarSummary {
  pkid: number;
  employee_name: string;
  employee_id: number;
  monthly_salary: number;
  working_days: number;
  overtime_hours: number;
  gross_salary: number;
  net_salary: number;
  status: string;
  month: string;
  year: number;
}

// List View - Blue Collar Summary
export interface BlueCollarSummary {
  pkid: number;
  employee_name: string;
  employee_id: number;
  hourly_rate: number;
  total_hours: number;
  overtime_hours: number;
  gross_salary: number;
  net_salary: number;
  status: string;
  month: string;
  year: number;
}

// Unified Salary Slip Summary for Table Display
export interface SalarySlipSummary {
  pkid: number;
  employee_name: string;
  employee_id: number;
  employee_category: EmployeeCategory;
  primary_amount: number; // monthly_salary or hourly_rate
  hours_or_days: number; // working_days or total_hours
  overtime_hours: number;
  gross_salary: number;
  net_salary: number;
  status: string;
  month: string;
  year: number;
}

// Dashboard Analytics
export interface PayrollSummary {
  white_collar: {
    total_employees: number;
    total_gross: number;
    average_salary: number;
    total_overtime: number;
  };
  blue_collar: {
    total_employees: number;
    total_gross: number;
    average_hourly_rate: number;
    total_hours: number;
    total_overtime_hours: number;
  };
}

// Calculation Results for White Collar
export interface WhiteCollarCalculationResult {
  base_salary: number;
  overtime_amount: number;
  total_allowances: number;
  penalty_amount: number;
  gross_salary: number;
  total_deductions: number;
  net_salary: number;
  breakdown: {
    monthly_salary: number;
    working_days: number;
    daily_rate: number;
    overtime_hourly_rate: number;
    penalty_per_day: number;
  };
}

// Calculation Results for Blue Collar
export interface BlueCollarCalculationResult {
  regular_amount: number;
  overtime_amount: number;
  total_allowances: number;
  gross_salary: number;
  total_deductions: number;
  net_salary: number;
  breakdown: {
    hourly_rate: number;
    regular_hours: number;
    overtime_first_2_hours: number;
    overtime_beyond_2_hours: number;
    overtime_rates: {
      first_2_hours_rate: number; // 1.5x
      beyond_2_hours_rate: number; // 2x
    };
  };
}

// Enhanced Salary Slip Detail Response
export interface SalarySlipDetailResponse {
  salary_slip: SalarySlipForm;
  employee_category: EmployeeCategory;
  calculation_result:
    | WhiteCollarCalculationResult
    | BlueCollarCalculationResult;
  allowances: Array<{
    pkid: number;
    name: string;
    amount: number;
    type: string;
  }>;
  deductions: Array<{
    pkid: number;
    name: string;
    amount: number;
    type: string;
  }>;
}

// Validation Rules
export interface ValidationRules {
  white_collar: {
    monthly_salary: { min: 1 };
    working_days: { max: 31 };
    overtime_hours: { min: 0 };
  };
  blue_collar: {
    hourly_rate: { min: 1 };
    total_hours_worked: { min: 0 };
    overtime_hours: { max_relative: 'total_hours_worked' };
  };
}

// Form Step Navigation
export type SalarySlipFormStep =
  | 'employee_selection'
  | 'salary_details'
  | 'calculation_preview'
  | 'confirmation';

// Form State Management
export interface SalarySlipFormState {
  current_step: SalarySlipFormStep;
  employee_category: EmployeeCategory | null;
  form_data: Partial<SalarySlipForm>;
  calculation_preview:
    | WhiteCollarCalculationResult
    | BlueCollarCalculationResult
    | null;
  validation_errors: Record<string, string>;
}

// Status Options
export const salarySlipStatusOptions = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'CALCULATED', label: 'Calculated' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PAID', label: 'Paid' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

// Month Options
export const monthOptions = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

// Employee Category Options with Visual Indicators
export const employeeCategoryOptionsEnhanced = [
  {
    value: 'WHITE_COLLAR',
    label: 'White Collar (Salaried)',
    icon: '📅',
    color: 'gray',
    description: 'Monthly fixed salary employees',
  },
  {
    value: 'BLUE_COLLAR',
    label: 'Blue Collar (Hourly)',
    icon: '⏰',
    color: 'blue',
    description: 'Hourly rate employees',
  },
  {
    value: 'MANAGEMENT',
    label: 'Management',
    icon: '👔',
    color: 'purple',
    description: 'Management level employees',
  },
  {
    value: 'EXECUTIVE',
    label: 'Executive',
    icon: '🎯',
    color: 'gold',
    description: 'Executive level employees',
  },
  {
    value: 'OUTSOURCE',
    label: 'Outsource',
    icon: '🤝',
    color: 'green',
    description: 'External contractors',
  },
] as const;

// Initial States
export const baseSalarySlipFormInitialState: BaseSalarySlipForm = {
  employee_pkid: 0,
  period_month: new Date().getMonth() + 1,
  period_year: new Date().getFullYear(),
  start_date: new Date(),
  end_date: new Date(),
  performance_bonus: 0,
  attendance_bonus: 0,
  additional_allowances: 0,
  additional_deductions: 0,
  notes: '',
};

export const whiteCollarFieldsInitialState: WhiteCollarFields = {
  monthly_salary: 0,
  working_days: 22,
  absent_days: 0,
  late_days: 0,
  overtime_hours: 0,
};

export const blueCollarFieldsInitialState: BlueCollarFields = {
  hourly_rate: 0,
  total_hours_worked: 0,
  regular_hours: 0,
  overtime_hours: 0,
  overtime_breakdown: {
    first_2_hours: 0,
    beyond_2_hours: 0,
  },
};

export const salarySlipFormInitialState: SalarySlipForm = {
  ...baseSalarySlipFormInitialState,
  white_collar: whiteCollarFieldsInitialState,
  blue_collar: blueCollarFieldsInitialState,
};
