export interface CharityProperty {
  pkid: number | null;
  code: string | null;
  name: string | null;
  legal_name: string | null;
  organization_type: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  postal_code?: string | null;
  phone: string | null;
  alternative_phone?: string | null;
  email: string | null;
  website?: string | null;
  pic_name?: string | null;
  pic_phone?: string | null;
  pic_email?: string | null;
  bank_name?: string | null;
  bank_account_number?: string | null;
  bank_account_name?: string | null;
  contribution_type: string | null;
  fixed_amount: string | number | null;
  percentage_amount: string | number | null;
  min_contribution?: string | number | null;
  max_contribution?: string | number | null;
  tax_deduction?: boolean | null;
  description?: string | null;
  status?: string | null;
  notes?: string | null;
}

export const charityInitialState: CharityProperty = {
  pkid: null,
  code: null,
  name: null,
  legal_name: null,
  organization_type: null,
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
  tax_deduction: false,
  description: '',
  status: 'ACTIVE',
};
