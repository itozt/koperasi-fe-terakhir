export interface AllowanceProperty {
  pkid: number;
  code: string;
  name: string;
  allowance_type: string; // Use AllowanceType if you have a type/enum
  calculation_type: string; // Use CalculationType if you have a type/enum
  amount?: number | null;
  percentage?: number | null;
  calculation_formula?: string | null;
  minimum_amount?: number | null;
  maximum_amount?: number | null;
  is_taxable: boolean;
  tax_percentage?: number | null;
  is_bpjs_component: boolean;
  recurring_type: string; // Use RecurringType if you have a type/enum
  applicable_positions?: string | null;
  applicable_departments?: string | null;
  effective_date: Date | string;
  end_date?: Date | string | null;
  status: string; // Use AllowanceStatus if you have a type/enum
  description?: string | null;
  notes?: string | null;
}

export const allowanceInitialState: AllowanceProperty = {
  pkid: 0,
  code: '',
  name: '',
  allowance_type: '',
  calculation_type: '',
  amount: null,
  percentage: null,
  calculation_formula: null,
  minimum_amount: null,
  maximum_amount: null,
  is_taxable: false,
  tax_percentage: null,
  is_bpjs_component: false,
  recurring_type: '',
  applicable_positions: null,
  applicable_departments: null,
  effective_date: '',
  end_date: null,
  status: '',
  description: null,
  notes: null,
};
