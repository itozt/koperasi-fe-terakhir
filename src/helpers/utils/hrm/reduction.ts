export interface ReductionProperty {
  pkid: number; // Primary key identifier for the reduction
  code: string; // Unique code for the reduction
  name: string; // Name of the reduction
  reduction_type: ReductionType; // Type of the reduction (e.g., fixed, percentage)
  calculation_type: CalculationType; // Method of calculation (e.g., fixed amount, percentage, formula)
  amount?: number; // Fixed amount for the reduction (if applicable)
  percentage?: number; // Percentage for the reduction (if applicable)
  calculation_formula?: string; // Formula used for the calculation (if applicable)
  minimum_amount?: number; // Minimum amount for the reduction
  maximum_amount?: number; // Maximum amount for the reduction
  is_taxable: boolean; // Indicates if the reduction affects taxable income
  is_bpjs_component: boolean; // Indicates if the reduction is a BPJS component
  recurring_type: RecurringType; // Recurrence type of the reduction (e.g., monthly, yearly)
  applicable_positions?: string; // JSON array of positions where the reduction applies
  applicable_departments?: string; // JSON array of departments where the reduction applies
  effective_date: Date; // Date when the reduction becomes effective
  end_date?: Date; // Optional date when the reduction ends
  requires_approval: boolean; // Indicates if the reduction requires approval
  approval_levels: number; // Number of approval levels required
  status: ReductionStatus; // Status of the reduction (e.g., active, inactive)
  description?: string; // Optional description of the reduction
  notes?: string; // Optional additional notes about the reduction
}

export enum ReductionType {
  LOAN = 'LOAN',
  PENALTY = 'PENALTY',
  TAX = 'TAX',
  INSURANCE = 'INSURANCE',
  SOCIAL_SECURITY = 'SOCIAL_SECURITY',
  UNION_DUES = 'UNION_DUES',
  ABSENCE = 'ABSENCE',
  LATE = 'LATE',
  OTHER = 'OTHER',
}

export enum CalculationType {
  FIXED = 'FIXED',
  PERCENTAGE = 'PERCENTAGE',
  FORMULA = 'FORMULA',
  ATTENDANCE = 'ATTENDANCE',
  PERFORMANCE = 'PERFORMANCE',
  MANUAL = 'MANUAL',
}

export enum RecurringType {
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  SEMI_ANNUAL = 'SEMI_ANNUAL',
  ANNUAL = 'ANNUAL',
  ONE_TIME = 'ONE_TIME',
  INSTALLMENT = 'INSTALLMENT',
}

export enum ReductionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
}

export const reductionInitialState: ReductionProperty = {
  pkid: 0,
  code: '',
  name: '',
  reduction_type: ReductionType.OTHER,
  calculation_type: CalculationType.FIXED,
  amount: 0,
  percentage: 0,
  calculation_formula: '',
  minimum_amount: 0,
  maximum_amount: 0,
  is_taxable: false,
  is_bpjs_component: false,
  recurring_type: RecurringType.MONTHLY,
  applicable_positions: '',
  applicable_departments: '',
  effective_date: new Date(),
  end_date: undefined,
  requires_approval: false,
  approval_levels: 0,
  status: ReductionStatus.ACTIVE,
  description: '',
  notes: '',
};
