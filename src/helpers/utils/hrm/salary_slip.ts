// Re-export enhanced payroll types with proper TypeScript syntax
export type {
  BaseSalarySlipForm,
  BlueCollarFields,
  EmployeeCategory,
  EmployeeFilter,
  SalarySlipForm,
  SalarySlipFormState,
  WhiteCollarFields,
} from '@/helpers/utils/hrm/payroll';

// Specific interfaces for salary slip data with category distinctions
export interface WhiteCollarSalarySlip extends SalarySlipProperty {
  monthly_salary?: number; // From white collar fields
  working_days?: number;
  absent_days?: number;
  late_days?: number;
  overtime_hours?: number;
}

export interface BlueCollarSalarySlip extends SalarySlipProperty {
  hourly_rate?: number; // From blue collar fields
  total_hours?: number;
  regular_hours?: number;
  overtime_hours?: number;
  overtime_rate_1_5x?: number;
  overtime_rate_2x?: number;
}

// Updated to match actual API response structure
export interface SalarySlipProperty {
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
}

// export interface AllowanceProperty {
//   pkid: number | null;
//   amount: number;
//   AllowanceName: {
//     pkid: number | null;
//     name: string | null;
//     type: string | null;
//   } | null;
// }

// export interface ReductionProperty {
//   pkid: number | null;
//   amount: number;
//   ReductionName: {
//     pkid: number | null;
//     name: string | null;
//   } | null;
// }

// export interface CountSalarySlipWhiteInput {
//   employee_id: number;
//   gaji_pokok: number;
//   tunjangan_lain: number;
//   pengurangan_lain: number;
//   penalti: number;
//   gaji_lembur: number;
//   month: number;
//   year: number;
// }

// export interface CountSalarySlipWhiteOutput {
//   gaji_pokok: number;
//   tunjangan_tetap_position: number;
//   tunjangan_tetap_ptkp: number;
//   tunjangan_pph: number;
//   benefit_bpjs_kesehatan: number;
//   benefit_bpjs_tk_jht: number;
//   benefit_bpjs_tk_jkk: number;
//   benefit_bpjs_tk_jkm: number;
//   benefit_bpjs_tk_jp: number;
//   deduction_asuransi_pribadi: number;
//   deduction_amal: number;
//   deduction_bpjs_kesehatan: number;
//   deduction_bpjs_tk_jht: number;
//   deduction_bpjs_tk_jp: number;
//   deduction_pph21: number;
//   penghasilanTetap: number;
//   penghasilanBruto: number;
//   takeHomePay: number;
// }

// export interface GetSalarySlipWhiteSummarized {
//   salary_slip: SalarySlipProperty | null;
//   allowances: AllowanceProperty[] | null;
//   allowance_total: number;
//   reductions: ReductionProperty[] | null;
//   reduction_total: number;
//   count_input: CountSalarySlipWhiteInput | null;
//   count_output: CountSalarySlipWhiteOutput | null;
// }

// export interface CountSalarySlipBlueInput {
//   employee_id: number;
//   gaji_pokok: number;
//   penalti: number;
//   tunjangan_lain: number;
//   pengurangan_lain: number;
//   work_hour: number;
//   start_date: Date;
//   last_date: Date;
// }

// export interface CountSalarySlipBlueOutput {
//   gaji_pokok: number;
//   deduction_asuransi_pribadi: number;
//   deduction_amal: number;
//   deduction_pph21: number;
//   penghasilanTetap: number;
//   penghasilanBruto: number;
//   takeHomePay: number;
// }

// export interface GetSalarySlipBlueSummarized {
//   salary_slip: SalarySlipProperty | null;
//   allowances: AllowanceProperty[];
//   reductions: ReductionProperty[];
//   input: CountSalarySlipBlueInput | null;
//   output: CountSalarySlipBlueOutput | null;
// }

// export interface ViewSalarySlipWhite {
//   pkid: number;
//   fullname: string;
//   month: string;
//   year: number;
//   gaji_take_home: number | string;
//   benefit_bpjs_kesehatan: number | string;
//   status: string;
// }

// // Initial states updated to match new API structure
// export const salaryListInitialState: SalarySlipProperty = {
//   pkid: 0,
//   code: '',
//   employee_pkid: 0,
//   period_month: 0,
//   period_year: 0,
//   start_date: '',
//   end_date: '',
//   base_salary: '0.00',
//   position_allowance: '0.00',
//   family_allowance: '0.00',
//   overtime_pay: '0.00',
//   performance_bonus: '0.00',
//   attendance_bonus: '0.00',
//   absence_penalty: '0.00',
//   late_penalty: '0.00',
//   other_penalty: '0.00',
//   tax_base_amount: '0.00',
//   tax_rate: '0.00',
//   tax_method: 'GROSS',
//   tax_allowance: '0.00',
//   income_tax_amount: '0.00',
//   is_tax_returned: false,
//   personal_insurance: '0.00',
//   health_insurance_employee: '0.00',
//   health_insurance_company: '0.00',
//   social_security_jht_employee: '0.00',
//   social_security_jht_company: '0.00',
//   social_security_jp_employee: '0.00',
//   social_security_jp_company: '0.00',
//   social_security_jkk: '0.00',
//   social_security_jkm: '0.00',
//   charity_amount: '0.00',
//   other_allowance: '0.00',
//   other_deduction: '0.00',
//   gross_salary: '0.00',
//   total_deduction: '0.00',
//   net_salary: '0.00',
//   payment_status: 'DRAFT',
//   payment_date: null,
//   payment_method: null,
//   payment_reference: null,
//   journal_status: 'PENDING',
//   notes: '',

// };

// export const allowanceInitialState: AllowanceProperty = {
//   pkid: null,
//   amount: 0,
//   AllowanceName: null,
// };

// export const reductionInitialState: ReductionProperty = {
//   pkid: null,
//   amount: 0,
//   ReductionName: null,
// };

// export const countSalarySlipWhiteOutputInitialState: CountSalarySlipWhiteOutput = {
//   gaji_pokok: 0,
//   tunjangan_tetap_position: 0,
//   tunjangan_tetap_ptkp: 0,
//   tunjangan_pph: 0,
//   benefit_bpjs_kesehatan: 0,
//   benefit_bpjs_tk_jht: 0,
//   benefit_bpjs_tk_jkk: 0,
//   benefit_bpjs_tk_jkm: 0,
//   benefit_bpjs_tk_jp: 0,
//   deduction_asuransi_pribadi: 0,
//   deduction_amal: 0,
//   deduction_bpjs_kesehatan: 0,
//   deduction_bpjs_tk_jht: 0,
//   deduction_bpjs_tk_jp: 0,
//   deduction_pph21: 0,
//   penghasilanTetap: 0,
//   penghasilanBruto: 0,
//   takeHomePay: 0,
// };

// export const getSalarySlipWhiteSummarizedInitialState: GetSalarySlipWhiteSummarized = {
//   salary_slip: null,
//   allowances: null,
//   allowance_total: 0,
//   reductions: null,
//   reduction_total: 0,
//   count_input: null,
//   count_output: null,
// };

// export const getSalarySlipBlueSummarizedInitialState: GetSalarySlipBlueSummarized = {
//   salary_slip: null,
//   allowances: [],
//   reductions: [],
//   input: null,
//   output: null,
// };
