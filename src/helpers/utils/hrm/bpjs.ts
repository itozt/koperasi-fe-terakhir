export interface AssignBPJSProperty {
  pkid?: string;
  bpjs_type: string;
  company_percentage?: number;
  employee_percentage?: number;
  company_amount?: number;
  employee_amount?: number;
  calculation_type?: string;
  calculation_base?: string;
  min_salary_base?: number;
  max_salary_base?: number;
  description?: string;
}

export const assignBPJSInitialState: AssignBPJSProperty = {
  bpjs_type: '',
  company_percentage: undefined,
  employee_percentage: undefined,
  company_amount: undefined,
  employee_amount: undefined,
  calculation_type: 'FIXED',
  calculation_base: 'BASIC_SALARY',
  min_salary_base: undefined,
  max_salary_base: undefined,
  description: '',
};
