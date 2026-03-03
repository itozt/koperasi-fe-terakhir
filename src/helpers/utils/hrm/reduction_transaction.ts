export interface ReductionTransactionProperty {
  pkid: number; // Primary key identifier for the reduction transaction
  code: string; // Unique code for the reduction transaction
  salary_slip_pkid: number; // Foreign key referencing the associated salary slip
  reduction_pkid: number; // Foreign key referencing the reduction type
  employee_pkid: number; // Foreign key referencing the employee
  calculation_date: Date; // Date when the calculation was performed
  period_start: Date; // Start date of the reduction period
  period_end: Date; // End date of the reduction period
  base_amount: number; // Base amount for the reduction
  actual_amount: number; // Actual amount deducted for the reduction
  tax_amount: number; // Tax amount associated with the reduction
  bpjs_amount: number; // BPJS (social security) amount associated with the reduction
  calculation_formula_used?: string; // Formula used for the calculation (optional)
  calculation_details?: string; // Detailed calculation in JSON format (optional)
  status:
    | 'DRAFT'
    | 'CALCULATED'
    | 'VERIFIED'
    | 'APPROVED'
    | 'PROCESSED'
    | 'PAID'
    | 'CANCELLED'; // Status of the transaction (e.g., draft, verified)
  verification_date?: Date; // Date when the transaction was verified (optional)
  verification_notes?: string; // Notes related to the verification process (optional)
  processed_date?: Date; // Date when the transaction was processed (optional)
  payment_date?: Date; // Date when the payment was made (optional)
  journal_status: 'PENDING' | 'PROCESSED' | 'VERIFIED'; // Status of the journal entry (e.g., pending, posted)
  notes?: string; // Additional notes or remarks about the transaction (optional)
}

export const reductionTransactionInitialState: ReductionTransactionProperty = {
  pkid: 0,
  code: '',
  salary_slip_pkid: 0,
  reduction_pkid: 0,
  employee_pkid: 0,
  calculation_date: new Date(),
  period_start: new Date(),
  period_end: new Date(),
  base_amount: 0,
  actual_amount: 0,
  tax_amount: 0,
  bpjs_amount: 0,
  calculation_formula_used: '',
  calculation_details: '',
  status: 'DRAFT',
  verification_date: undefined,
  verification_notes: '',
  processed_date: undefined,
  payment_date: undefined,
  journal_status: 'PENDING',
  notes: '',
};

// Simpler interface for creating reduction transactions from salary slips
export interface SalarySlipReductionTransactionCreate {
  ss_id: number; // Salary slip ID
  amount: number; // Reduction amount
  reduction_name_id: number; // Reduction name/type ID
}
