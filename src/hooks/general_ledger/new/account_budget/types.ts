/**
 * Account Budget TypeScript Type Definitions
 * Covers Budget Targets and Budget Transfers
 */

// ============================================================================
// COMMON TYPES
// ============================================================================

export type BudgetScopeType = 'GENERAL' | 'DEPARTMENT' | 'PROJECT';

export interface GLAccountInfo {
  id: number;
  account_code: string;
  account_name: string;
  name?: string; // API alias
  account_no?: string; // API alias
}

// ============================================================================
// BUDGET TARGET TYPES
// ============================================================================

export interface AccountBudgetTargetDetail {
  id: number;
  account_budget_target_id: number;
  account_id: number;
  amount_period: string; // decimal as string
  used_amount: string;
  adjusted_amount: string;
  memo?: string | null;
  account?: GLAccountInfo;
  created_at: string;
  updated_at: string;
}

export interface AccountBudgetTarget {
  id: number;
  budget_year: number;
  budget_month: number;
  scope_type: BudgetScopeType;
  department_id?: number | null;
  project_id?: number | null;
  analyst_name?: string | null;
  notes?: string | null;
  details: AccountBudgetTargetDetail[];
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  is_deleted?: boolean;
}

export interface AccountBudgetTargetSummary {
  total_budget: string;
  total_used: string;
  total_adjusted: string;
  total_available: string;
  average_utilization: string;
  over_budget_count: number;
  total_accounts: number;
}

export interface BudgetMonitoringItem {
  id: number;
  budget_year: number;
  budget_month: number;
  scope_type: BudgetScopeType;
  account_id: number;
  account_code: string;
  account_name: string;
  amount_period: string;
  target_amount?: string | number; // Added
  used_amount: string;
  adjusted_amount: string;
  available_budget: string;
  utilization_rate: string; // percentage as string
  is_over_budget: boolean;
  department_id?: number | null;
  project_id?: number | null;
  transfer_count?: number; // Added
  last_transfer_date?: string | null; // Added
  transfers?: AccountBudgetTransfer[]; // Added
  analyst_name?: string; // Added
  notes?: string; // Added
  account?: GLAccountInfo; // Added
}

export interface BudgetTargetValidationResult {
  is_valid: boolean;
  errors: string[];
  warnings: string[];
}

// ============================================================================
// BUDGET TRANSFER TYPES
// ============================================================================

export interface AccountBudgetTransfer {
  id: number;
  transaction_number: string;
  trans_date: string; // ISO date
  transfer_year: number;
  from_month: number;
  to_month: number;
  from_account_id: number;
  to_account_id: number;
  transfer_amount: string; // decimal as string
  description?: string | null;
  from_account?: GLAccountInfo;
  to_account?: GLAccountInfo;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  is_deleted?: boolean;
}

export interface BudgetTransferValidationResult {
  is_valid: boolean;
  can_transfer: boolean;
  errors: string[];
  warnings: string[];
  available_from: string;
  required_amount: string;
}

// ============================================================================
// REQUEST TYPES - BUDGET TARGET
// ============================================================================

export interface CreateBudgetTargetDetailRequest {
  account_id: number;
  amount_period: string;
  memo?: string;
}

export interface CreateBudgetTargetRequest {
  budget_year: number;
  budget_month: number;
  scope_type: BudgetScopeType;
  department_id?: number | null;
  project_id?: number | null;
  analyst_name?: string;
  notes?: string;
  details: CreateBudgetTargetDetailRequest[];
}

export interface UpdateBudgetTargetRequest {
  budget_year?: number;
  budget_month?: number;
  scope_type?: BudgetScopeType;
  department_id?: number | null;
  project_id?: number | null;
  analyst_name?: string;
  notes?: string;
  details?: CreateBudgetTargetDetailRequest[];
}

export interface BulkCreateBudgetTargetRequest {
  items: CreateBudgetTargetRequest[];
}

export interface BulkUpdateBudgetTargetRequest {
  items: Array<{
    id: number;
    data: UpdateBudgetTargetRequest;
  }>;
}

// ============================================================================
// REQUEST TYPES - BUDGET TRANSFER
// ============================================================================

export interface CreateBudgetTransferRequest {
  trans_date: string; // ISO date
  transfer_year: number;
  from_month: number;
  to_month: number;
  from_account_id: number;
  to_account_id: number;
  transfer_amount: string;
  description?: string;
}

export interface UpdateBudgetTransferRequest {
  trans_date?: string;
  transfer_year?: number;
  from_month?: number;
  to_month?: number;
  from_account_id?: number;
  to_account_id?: number;
  transfer_amount?: string;
  description?: string;
}

export interface BulkCreateBudgetTransferRequest {
  items: CreateBudgetTransferRequest[];
}

export interface BulkUpdateBudgetTransferRequest {
  items: Array<{
    id: number;
    data: UpdateBudgetTransferRequest;
  }>;
}

// ============================================================================
// QUERY PARAMS TYPES
// ============================================================================

export interface BudgetTargetQueryParams {
  page?: number;
  per_page?: string;
  budget_year?: number;
  budget_month?: number;
  scope_type?: BudgetScopeType;
  department_id?: number;
  project_id?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
  search?: string;
}

export interface BudgetTargetDropdownQueryParams {
  budget_year?: number;
  budget_month?: number;
  scope_type?: BudgetScopeType;
  department_id?: number;
  project_id?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface BudgetMonitoringQueryParams {
  page?: number;
  per_page?: string;
  budget_year?: number;
  budget_month?: number;
  scope_type?: BudgetScopeType;
  department_id?: number;
  project_id?: number;
  account_id?: number;
  is_over_budget?: boolean;
  min_utilization?: number;
  max_utilization?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface BudgetTransferQueryParams {
  page?: number;
  per_page?: string;
  transfer_year?: number;
  from_month?: number;
  to_month?: number;
  from_account_id?: number;
  to_account_id?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface BudgetTransferDropdownQueryParams {
  transfer_year?: number;
  from_month?: number;
  to_month?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

// ============================================================================
// DROPDOWN TYPES
// ============================================================================

export interface BudgetTargetDropdownItem {
  id: number;
  label: string; // Format: "YYYY-MM - {scope_type}"
  budget_year: number;
  budget_month: number;
  scope_type: BudgetScopeType;
}

export interface BudgetTransferDropdownItem {
  id: number;
  label: string; // Format: "{transaction_number} - {trans_date}"
  transaction_number: string;
  trans_date: string;
}

// ============================================================================
// BULK OPERATION RESPONSE
// ============================================================================

export interface BulkOperationResult<T> {
  total: number;
  total_success: number;
  total_failed: number;
  success_items: T[];
  failed_items: Array<{
    index: number;
    error: string;
    item?: unknown;
  }>;
}

// ============================================================================
// CSV EXPORT PARAMS
// ============================================================================

export interface BudgetTargetCSVExportParams {
  budget_year?: number;
  budget_month?: number;
  scope_type?: BudgetScopeType;
  department_id?: number;
  project_id?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface BudgetMonitoringCSVExportParams {
  budget_year?: number;
  budget_month?: number;
  scope_type?: BudgetScopeType;
  department_id?: number;
  project_id?: number;
  account_id?: number;
  is_over_budget?: boolean;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

export interface BudgetTransferCSVExportParams {
  transfer_year?: number;
  from_month?: number;
  to_month?: number;
  include_deleted?: boolean;
  only_deleted?: boolean;
}

// ============================================================================
// COPY OPERATION
// ============================================================================

export interface CopyBudgetTargetParams {
  new_year: number;
  new_month: number;
}
