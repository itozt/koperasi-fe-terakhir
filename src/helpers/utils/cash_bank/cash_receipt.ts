import { CashAccount } from './cash_account';

export interface CashReceiptDetailProperty {
  account: string;
  account_name: string;
  total_amount: number;
  account_value: number;
  account_tax?: number;
  other_account_fees?: number;
  description?: string;
}

export const cashReceiptDetailInitialState: CashReceiptDetailProperty = {
  account: '',
  account_name: '',
  total_amount: 0,
  account_value: 0,
  account_tax: 0,
  other_account_fees: 0,
  description: '',
};

export interface CashReceiptProperty {
  code: string | null;
  cash_account_pkid: number | null;
  reference_code?: string | null;
  receipt_date: string | null;
  receipt_amount: number | null;
  payment_method: string | null;
  admin_fee?: number | null;
  delivery_cost?: number | null;
  sub_total: number | null;
  total: number | null;
  payment_type: string | null;
  payment_reference?: string | null;
  additional_notes?: string | null;
  cashAccountDetails: CashReceiptDetailProperty[]; // Mapping to form state
  cashReceiptDetails?: CashReceiptDetailProperty[]; // Mapping to backend
}

export const cashReceiptInitialState: CashReceiptProperty = {
  code: null,
  cash_account_pkid: null,
  reference_code: null,
  receipt_date: null,
  receipt_amount: null,
  payment_method: null,
  admin_fee: null,
  sub_total: null,
  total: null,
  payment_type: null,
  payment_reference: null,
  additional_notes: null,
  delivery_cost: 0,
  cashAccountDetails: [],
  cashReceiptDetails: [],
};

export interface CashReceipt {
  pkid: number;
  code: string;
  cash_account_pkid: string;
  reference_code?: string;
  receipt_date: string;
  receipt_amount: number;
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
  cashReceiptDetails: CashReceiptDetailProperty[];
  cashAccount: CashAccount;
}

export interface CashReceiptData extends Omit<
  CashReceipt,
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
