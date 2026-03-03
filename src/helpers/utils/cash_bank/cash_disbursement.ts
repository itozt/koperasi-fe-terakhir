import { CashAccount } from './cash_account';

export interface CashDisbursementDetailProperty {
  account: string;
  account_name: string;
  total_amount: number;
  account_value: number;
  account_tax?: number;
  other_account_fees?: number;
  description?: string;
}

export const cashDisbursementDetailInitialState: CashDisbursementDetailProperty =
  {
    account: '',
    account_name: '',
    total_amount: 0,
    account_value: 0,
    account_tax: 0,
    other_account_fees: 0,
    description: '',
  };

export interface CashDisbursementProperty {
  code: string | null;
  cash_account_pkid: number | null;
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
  details: CashDisbursementDetailProperty[]; // Mapping to form state
  cashDisbursementDetails?: CashDisbursementDetailProperty[]; // Mapping to backend
}

export const cashDisbursementInitialState: CashDisbursementProperty = {
  code: null,
  cash_account_pkid: null,
  reference_code: null,
  disbursement_date: null,
  disbursement_amount: null,
  payment_method: null,
  admin_fee: null,
  sub_total: null,
  total: null,
  payment_type: null,
  payment_reference: null,
  additional_notes: null,
  delivery_cost: 0,
  details: [],
  cashDisbursementDetails: [],
};

export interface CashDisbursement {
  pkid: number;
  code: string;
  cash_account_pkid: string;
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
  cashDisbursementDetails: CashDisbursementDetailProperty[];
  cashAccount: CashAccount;
}

export interface CashDisbursementData extends Omit<
  CashDisbursement,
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
