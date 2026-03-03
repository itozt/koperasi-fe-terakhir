/**
 * Currency Seed Data
 * Based on Accurate-style multi-currency system
 * References COA accounts for proper account mapping
 */

import type { Currency } from '@/helpers/utils/general_ledger/currency';

const now = new Date().toISOString();

/**
 * Currency Seed Data with Account Mappings
 *
 * Account Mappings Reference (from COA_SEED_DATA):
 * - ID 110201: Piutang Usaha IDR (Account Receivable IDR)
 * - ID 110202: Piutang Usaha USD (Account Receivable USD)
 * - ID 210101: Utang Usaha IDR (Account Payable IDR)
 * - ID 720002: Rugi Selisih Kurs Terealisasi (Realized Gain/Loss)
 * - ID 720003: Rugi/Laba Belum Terealisasi (Unrealized Gain/Loss)
 */
export const CURRENCY_SEED_DATA: Currency[] = [
  // ========================================================================
  // BASE CURRENCY: IDR (Indonesian Rupiah)
  // ========================================================================
  {
    id: 50,
    code: 'IDR',
    name: 'Indonesian Rupiah',
    symbol: 'Rp',
    decimal_places: 0,
    is_base_currency: true,
    is_active: true,

    // Account Mappings for IDR (Base Currency)
    // Note: For base currency, realized/unrealized accounts are typically NULL
    // or point to general gain/loss accounts, as there's no exchange rate variance
    default_ar_account_id: 110201, // Piutang Usaha IDR
    default_ap_account_id: 210101, // Utang Usaha IDR
    default_adv_sales_account_id: null, // Optional: Will be configured per company
    default_adv_purchase_account_id: null,
    default_sales_disc_account_id: null,
    default_realized_gl_account_id: 720002, // Rugi Selisih Kurs (Terealisasi)
    default_unrealized_gl_account_id: 720003, // Rugi/Laba Belum Terealisasi

    is_deleted: false,
    created_at: now,
    updated_at: now,
  },

  // ========================================================================
  // FOREIGN CURRENCY: USD (US Dollar)
  // ========================================================================
  {
    id: 51,
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    decimal_places: 2,
    is_base_currency: false,
    is_active: true,

    // Account Mappings for USD (Foreign Currency)
    // Critical: These accounts MUST have currency_id = 51 (USD)
    default_ar_account_id: 110202, // Piutang Usaha USD (from COA)
    default_ap_account_id: null, // TODO: Create Utang Usaha USD in COA
    default_adv_sales_account_id: null, // Optional
    default_adv_purchase_account_id: null,
    default_sales_disc_account_id: null,

    // Gain/Loss accounts are in IDR (base currency)
    default_realized_gl_account_id: 720002, // Rugi Selisih Kurs (Terealisasi)
    default_unrealized_gl_account_id: 720003, // Rugi/Laba Belum Terealisasi

    is_deleted: false,
    created_at: now,
    updated_at: now,
  },

  // ========================================================================
  // FOREIGN CURRENCY: SGD (Singapore Dollar)
  // ========================================================================
  {
    id: 52,
    code: 'SGD',
    name: 'Singapore Dollar',
    symbol: 'S$',
    decimal_places: 2,
    is_base_currency: false,
    is_active: true,

    // Account Mappings for SGD (Foreign Currency)
    // Note: SGD-specific accounts should be created in COA first
    default_ar_account_id: null, // TODO: Create Piutang Usaha SGD
    default_ap_account_id: null, // TODO: Create Utang Usaha SGD
    default_adv_sales_account_id: null,
    default_adv_purchase_account_id: null,
    default_sales_disc_account_id: null,

    // Gain/Loss accounts (in base currency IDR)
    default_realized_gl_account_id: 720002,
    default_unrealized_gl_account_id: 720003,

    is_deleted: false,
    created_at: now,
    updated_at: now,
  },

  // ========================================================================
  // FOREIGN CURRENCY: EUR (Euro) - Optional
  // ========================================================================
  {
    id: 53,
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    decimal_places: 2,
    is_base_currency: false,
    is_active: true,

    default_ar_account_id: null,
    default_ap_account_id: null,
    default_adv_sales_account_id: null,
    default_adv_purchase_account_id: null,
    default_sales_disc_account_id: null,
    default_realized_gl_account_id: 720002,
    default_unrealized_gl_account_id: 720003,

    is_deleted: false,
    created_at: now,
    updated_at: now,
  },

  // ========================================================================
  // FOREIGN CURRENCY: MYR (Malaysian Ringgit) - Optional
  // ========================================================================
  {
    id: 54,
    code: 'MYR',
    name: 'Malaysian Ringgit',
    symbol: 'RM',
    decimal_places: 2,
    is_base_currency: false,
    is_active: true,

    default_ar_account_id: null,
    default_ap_account_id: null,
    default_adv_sales_account_id: null,
    default_adv_purchase_account_id: null,
    default_sales_disc_account_id: null,
    default_realized_gl_account_id: 720002,
    default_unrealized_gl_account_id: 720003,

    is_deleted: false,
    created_at: now,
    updated_at: now,
  },
];

export default CURRENCY_SEED_DATA;
