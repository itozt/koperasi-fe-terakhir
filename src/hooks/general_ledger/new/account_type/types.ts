/**
 * Account Type TypeScript Type Definitions
 * Based on backend DTOs from erp-gl/internal/adapters/primary/http/dto/account_type_dto.go
 */

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

export type ReportType = 'BALANCE_SHEET' | 'INCOME_STATEMENT';
export type NormalBalance = 'DEBIT' | 'CREDIT';
export type SubledgerRequirement =
  | 'NONE'
  | 'CUSTOMER'
  | 'VENDOR'
  | 'ITEM'
  | 'FIXED_ASSET';

// ============================================================================
// MAIN ENTITY
// ============================================================================

/**
 * Account Type entity
 * Note: No audit fields (created_at, updated_at) - this is static master data
 */
export interface AccountType {
  id: string;
  name_id: string;
  report_type: ReportType;
  normal_balance: NormalBalance;
  allow_multicurrency: boolean;
  subledger_requirement: SubledgerRequirement;
  is_cash_bank: boolean;
  is_closed_at_year_end: boolean;
  // UI Support / Optional Fields
  description?: string;
  coa_groups?: { id: string | number; code: string; name: string }[];
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
}

// ============================================================================
// REQUEST DTOs
// ============================================================================

/**
 * Request body for creating an account type
 */
export interface CreateAccountTypeRequest {
  id: string;
  name_id: string;
  report_type: ReportType;
  normal_balance: NormalBalance;
  allow_multicurrency: boolean;
  subledger_requirement: SubledgerRequirement;
  is_cash_bank: boolean;
  is_closed_at_year_end: boolean;
  description?: string;
}

/**
 * Request body for updating an account type
 * All fields are optional (PATCH behavior)
 * Note: ID cannot be changed (immutable primary key)
 */
export interface UpdateAccountTypeRequest {
  name_id?: string;
  report_type?: ReportType;
  normal_balance?: NormalBalance;
  allow_multicurrency?: boolean;
  subledger_requirement?: SubledgerRequirement;
  is_cash_bank?: boolean;
  is_closed_at_year_end?: boolean;
  description?: string;
}

// ============================================================================
// DROPDOWN & MINIMAL DTOs
// ============================================================================

/**
 * Minimal DTO for dropdown selection
 */
export interface AccountTypeDropdown {
  id: string;
  name_id: string;
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing account types
 */
export interface AccountTypeQueryParams {
  page?: number;
  per_page?: number | 'all';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk create request
 */
export interface BulkCreateAccountTypeRequest {
  items: CreateAccountTypeRequest[];
}

/**
 * Bulk update request
 */
export interface BulkUpdateAccountTypeRequest {
  items: Array<{
    id: string;
    data: UpdateAccountTypeRequest;
  }>;
}

/**
 * Bulk delete request
 */
export interface BulkDeleteAccountTypeRequest {
  ids: string[];
}
