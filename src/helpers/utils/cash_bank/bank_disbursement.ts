import { BankAccount } from './bank_account';

export const paymentTypes = [
  {
    value: 'invoice',
    label: 'Invoice',
  },
  {
    value: 'invoice-dp',
    label: 'Invoice DP',
  },

  {
    value: 'other',
    label: 'Other',
  },
];
export interface BankDisbursementDetailProperty {
  account: string;
  account_name: string;
  total_amount: number;
  account_value: number;
  account_tax?: number;
  other_account_fees?: number;
  description?: string;
}

export const bankDisbursementDetailInitialState: BankDisbursementDetailProperty =
  {
    account: '',
    account_name: '',
    total_amount: 0,
    account_value: 0,
    account_tax: 0,
    other_account_fees: 0,
    description: '',
  };

export interface BankDisbursementProperty {
  code: string | null;
  bank_account_pkid: number | null;
  reference_code?: string | null;
  disbursement_date: string | null;
  disbursement_amount: number | null;
  payment_method: string | null;
  admin_fee?: number | null;
  delivery_cost?: number | null;
  sub_total: number | null;
  total: number | null;
  payment_type: string | null;
  payment_reference?: string | null;
  additional_notes?: string | null;
  details: BankDisbursementDetailProperty[]; // Mapping to form state
  bankDisbursementDetails?: BankDisbursementDetailProperty[]; // Mapping to backend
}

export const bankDisbursementInitialState: BankDisbursementProperty = {
  code: null,
  bank_account_pkid: null,
  reference_code: null,
  disbursement_date: null,
  disbursement_amount: null,
  payment_method: null,
  admin_fee: null,
  sub_total: null,
  total: null,
  payment_type: 'invoice',
  payment_reference: null,
  additional_notes: null,
  delivery_cost: 0,
  details: [],
  bankDisbursementDetails: [],
};

export interface BankDisbursement {
  pkid: number;
  code: string;
  bank_account_pkid: string;
  reference_code?: string;
  disbursement_date: string;
  disbursement_amount: number;
  payment_method: string;
  admin_fee?: number;
  delivery_cost?: number;
  sub_total?: number;
  total: number;
  payment_type: string;
  payment_reference?: string;
  additional_notes?: string;
  created_by: string;
  created_date: string;
  updated_by?: string;
  updated_date?: string;
  is_deleted?: boolean;
  deleted_by?: string;
  deleted_date?: string;
  deleted_host?: string;
  bankDisbursementDetails: BankDisbursementDetailProperty[];
  bankAccount: BankAccount;
}

export interface BankDisbursementData extends Omit<
  BankDisbursement,
  'reference_code' | 'payment_reference' | 'additional_notes' | 'admin_fee'
> {
  reference_code: string;
  payment_reference: string;
  additional_notes: string;
  admin_fee: number;
}

export interface PaymentMethodOption {
  value: string;
  label: string;
}

export interface PaymentTypeOption {
  value: string;
  label: string;
}
