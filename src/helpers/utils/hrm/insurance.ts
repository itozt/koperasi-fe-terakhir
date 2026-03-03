export interface InsuranceProperty {
  pkid: number | null;
  code: string | null;
  name: string | null;
  legal_name?: string | null;
  insurance_type: string | null;
  provider_type: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  postal_code?: string | null;
  phone: string | null;
  alternative_phone: string | null;
  email: string | null;
  website?: string | null;
  pic_name: string | null;
  pic_phone: string | null;
  pic_email?: string | null;
  bank_name: string | null;
  bank_account_number: string | null;
  bank_account_name: string | null;
  contribution_type: string | null;
  fixed_amount?: number | null | string;
  percentage_amount?: number | null | string;
  min_contribution?: number | null | string;
  max_contribution?: number | null | string;
  employer_contribution?: number | null | string;
  employee_contribution?: number | null | string;
  policy_number?: string | null;
  registration_number?: string | null;
  coverage_details?: string | null;
  claim_procedure?: string | null;
  effective_date: string | null;
  end_date?: string | null;
  tax_deductible: boolean | null;
  status: string | null;
  description?: string | null;
  notes?: string | null;
}

export const insuranceInitialState: InsuranceProperty = {
  pkid: null,
  code: null,
  name: null,
  legal_name: null,
  insurance_type: null,
  provider_type: null,
  address: null,
  city: null,
  province: null,
  postal_code: null,
  phone: null,
  alternative_phone: null,
  email: null,
  website: null,
  pic_name: null,
  pic_phone: null,
  pic_email: null,
  bank_name: null,
  bank_account_number: null,
  bank_account_name: null,
  contribution_type: 'FIXED',
  fixed_amount: '0',
  percentage_amount: '0',
  min_contribution: '0',
  max_contribution: '0',
  employer_contribution: '0',
  employee_contribution: '0',
  policy_number: '',
  registration_number: '',
  coverage_details: '',
  claim_procedure: '',
  effective_date: '',
  end_date: '',
  tax_deductible: false,
  status: 'ACTIVE',
  description: '',
  notes: '',
};
