/**
 * Currency TypeScript Type Definitions
 * Based on backend DTOs from erp-gl/internal/core/contracts/currency_contracts.go
 */

// ============================================================================
// MAIN ENTITY
// ============================================================================

/**
 * GL Account Info (minimal for currency relations)
 */
export interface GLAccountInfo {
  id: number;
  account_no: string;
  name: string;
}

/**
 * Currency entity with full details
 */
export interface Currency {
  id: number;
  code: string;
  name: string;
  symbol: string;
  decimal_places: number;
  is_base_currency: boolean;
  is_base?: boolean;
  default_ar_account_id?: number | null;
  default_ap_account_id?: number | null;
  default_adv_sales_account_id?: number | null;
  default_adv_purchase_account_id?: number | null;
  default_sales_disc_account_id?: number | null;
  default_realized_gl_account_id?: number | null;
  default_unrealized_gl_account_id?: number | null;
  is_active: boolean;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  // Relations (populated when requested)
  default_ar_account?: GLAccountInfo;
  default_ap_account?: GLAccountInfo;
  default_adv_sales_account?: GLAccountInfo;
  default_adv_purchase_account?: GLAccountInfo;
  default_sales_disc_account?: GLAccountInfo;
  default_realized_gl_account?: GLAccountInfo;
  default_unrealized_gl_account?: GLAccountInfo;
}

// ============================================================================
// REQUEST DTOs
// ============================================================================

/**
 * Request body for creating a currency
 */
export interface CreateCurrencyRequest {
  code: string;
  name: string;
  symbol?: string;
  decimal_places?: number;
  is_base_currency?: boolean;
  default_ar_account_id?: number | null;
  default_ap_account_id?: number | null;
  default_adv_sales_account_id?: number | null;
  default_adv_purchase_account_id?: number | null;
  default_sales_disc_account_id?: number | null;
  default_realized_gl_account_id?: number | null;
  default_unrealized_gl_account_id?: number | null;
}

/**
 * Request body for updating a currency
 * All fields are optional (PATCH behavior)
 */
export interface UpdateCurrencyRequest {
  name?: string;
  symbol?: string;
  decimal_places?: number;
  is_base_currency?: boolean;
  default_ar_account_id?: number | null;
  default_ap_account_id?: number | null;
  default_adv_sales_account_id?: number | null;
  default_adv_purchase_account_id?: number | null;
  default_sales_disc_account_id?: number | null;
  default_realized_gl_account_id?: number | null;
  default_unrealized_gl_account_id?: number | null;
  is_active?: boolean;
}

// ============================================================================
// DROPDOWN & MINIMAL DTOs
// ============================================================================

/**
 * Minimal DTO for dropdown selection
 */
export interface CurrencyDropdown {
  id: number;
  code: string;
  name: string;
  symbol: string;
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing currencies
 */
export interface CurrencyQueryParams {
  page?: number;
  per_page?: number | 'all';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  include_deleted?: boolean;
  only_deleted?: boolean;
  is_active?: boolean;
  is_base?: boolean;
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk create request
 */
export interface BulkCreateCurrencyRequest {
  items: CreateCurrencyRequest[];
}

/**
 * Bulk update request
 */
export interface BulkUpdateCurrencyRequest {
  items: Array<{
    id: number;
    data: UpdateCurrencyRequest;
  }>;
}

/**
 * Bulk delete/restore request
 */
export interface BulkActionCurrencyRequest {
  ids: number[];
}
