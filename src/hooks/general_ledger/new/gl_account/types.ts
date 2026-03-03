// ============================================================================
// RELATED TYPES
// ============================================================================

/**
 * Account Type Info (minimal for relations)
 */
export interface AccountTypeInfo {
  id: string;
  name_id: string;
  report_type: string;
  normal_balance: string;
}

/**
 * Currency Info (minimal for relations)
 */
export interface CurrencyInfo {
  id: number;
  code: string;
  name: string;
  symbol: string;
}

// ============================================================================
// MAIN ENTITY
// ============================================================================

/**
 * GL Account entity with full details
 */
export interface GLAccount {
  id: number;
  created_at: string;
  created_by: string;
  created_host: string;
  updated_at: string;
  updated_by: string;
  updated_host: string;
  is_deleted: boolean;
  account_no: string;
  name: string;
  description?: string | null;
  account_type_id: string;
  currency_id: number;
  is_fiscal: boolean;
  parent_id?: number | null;
  depth_level: number;
  is_header: boolean;
  auto_number_id?: number | null;
  opening_balance: string; // decimal as string
  current_balance: string; // decimal as string
  as_of_date?: string | null; // ISO date string
  can_edit_opening_balance: boolean;
  is_suspended: boolean;
  // Relations (populated when requested)
  account_type?: AccountTypeInfo;
  currency?: CurrencyInfo;
  parent?: GLAccount;
}

// ============================================================================
// REQUEST DTOs
// ============================================================================

/**
 * Request body for creating a GL account
 */
export interface CreateGLAccountRequest {
  account_no: string; // Can be "AUTO" for auto-generation
  name: string;
  description?: string | null;
  account_type_id: string;
  currency_id: number;
  is_fiscal?: boolean;
  parent_id?: number | null;
  is_header?: boolean;
  auto_number_id?: number | null;
  opening_balance?: string; // decimal string
  as_of_date?: string; // ISO date string
  can_edit_opening_balance?: boolean;
  is_suspended?: boolean;
}

/**
 * Request body for updating a GL account
 */
export interface UpdateGLAccountRequest {
  account_no?: string;
  name?: string;
  description?: string | null;
  is_fiscal?: boolean;
  parent_id?: number | null;
  is_header?: boolean;
  auto_number_id?: number | null;
  opening_balance?: string;
  as_of_date?: string;
  is_suspended?: boolean;
}

// ============================================================================
// DROPDOWN & MINIMAL DTOs
// ============================================================================

/**
 * GL Account dropdown with hierarchy support
 */
export interface GLAccountDropdown {
  id: number;
  account_no: string;
  name: string;
  name_with_indent: string; // For hierarchy display in dropdown
  depth_level: number;
  is_header: boolean;
  currency?: string; // Currency code
  account_type_id?: string;
}

// ============================================================================
// SPECIAL REQUEST/RESPONSE DTOs
// ============================================================================

/**
 * Request for getting next account number
 */
export interface GetNextNumberRequest {
  parent_id?: number;
  account_type_id: string;
}

/**
 * Response from get next number
 */
export interface GetNextNumberResponse {
  next_number: string;
  suggested_name?: string;
}

/**
 * Response from get hierarchy
 */
export interface GetHierarchyResponse {
  account: GLAccount;
  parents: GLAccount[]; // From root to current
  children: GLAccount[]; // Direct children only
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing GL accounts
 */
export interface GLAccountQueryParams {
  page?: number;
  per_page?: number | 'all';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  include_deleted?: boolean;
  only_deleted?: boolean;
  is_header?: boolean;
  account_type_id?: string;
  ancestor_id?: number;
  only_suspended?: boolean;
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk create request
 */
export interface BulkCreateGLAccountRequest {
  items: CreateGLAccountRequest[];
}

/**
 * Bulk update request
 */
export interface BulkUpdateGLAccountRequest {
  items: Array<{
    id: number;
    data: UpdateGLAccountRequest;
  }>;
}

/**
 * Bulk action request (for delete/restore/suspend/activate)
 */
export interface BulkActionGLAccountRequest {
  ids: number[];
}
