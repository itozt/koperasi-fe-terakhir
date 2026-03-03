/**
 * Currency Property (Form Data)
 * Simplified interface for form inputs
 */
export interface CurrencyProperty {
  name: string | null;
  code: string | null;
  symbol: string | null;
  decimal_places: number;
  is_base_currency: boolean;
  is_active: boolean;

  // Account Mapping (Default Account Configuration)
  default_ar_account_id: number | null; // Account Receivable
  default_ap_account_id: number | null; // Account Payable
  default_adv_sales_account_id: number | null; // Advance Sales
  default_adv_purchase_account_id: number | null; // Advance Purchase
  default_sales_disc_account_id: number | null; // Sales Discount
  default_realized_gl_account_id: number | null; // Realized Gain/Loss
  default_unrealized_gl_account_id: number | null; // Unrealized Gain/Loss
}

/**
 * Currency Entity (Full Data)
 * Complete entity with metadata
 */
export interface Currency extends CurrencyProperty {
  id: number;
  tenant_id?: number;
  is_deleted?: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Initial state for Currency form
 */
export const CurrencyInitialState: CurrencyProperty = {
  name: '',
  code: '',
  symbol: '',
  decimal_places: 0,
  is_base_currency: false,
  is_active: true,
  default_ar_account_id: null,
  default_ap_account_id: null,
  default_adv_sales_account_id: null,
  default_adv_purchase_account_id: null,
  default_sales_disc_account_id: null,
  default_realized_gl_account_id: null,
  default_unrealized_gl_account_id: null,
};

// Common Currency Codes (ISO 4217)
export const CURRENCY_CODES = {
  IDR: 'IDR', // Indonesian Rupiah
  USD: 'USD', // US Dollar
  EUR: 'EUR', // Euro
  SGD: 'SGD', // Singapore Dollar
  MYR: 'MYR', // Malaysian Ringgit
} as const;

export type CurrencyCode = (typeof CURRENCY_CODES)[keyof typeof CURRENCY_CODES];
