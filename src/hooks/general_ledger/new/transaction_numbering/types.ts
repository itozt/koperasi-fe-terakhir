// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

/**
 * Auto Number Type
 * M = Monthly (reset every month)
 * Y = Yearly (reset every year)
 * D = Daily (reset every day)
 */
export type AutoNumberType = 'M' | 'Y' | 'C' | 'D';

/**
 * Component Type for numbering format
 */
export type ComponentType =
  | 'STATIC_TEXT'
  | 'YEAR'
  | 'MONTH'
  | 'DAY'
  | 'COUNTER'
  | 'ROMAN_MONTH';

// ============================================================================
// MAIN ENTITY
// ============================================================================

/**
 * Transaction Numbering Detail (component of format)
 */
export interface TransactionNumberingDetail {
  id: number;
  sequence: number;
  component_type: ComponentType;
  static_value?: string | null;
}

/**
 * Transaction Type Info (minimal for relations)
 */
export interface TransactionTypeInfo {
  id: string;
  name: string;
  module_category: string;
  is_active: boolean;
}

/**
 * Transaction Numbering entity with full details
 */
export interface TransactionNumbering {
  id: number;
  created_at: string;
  created_by: string;
  created_host: string;
  updated_at: string;
  updated_by: string;
  updated_host: string;
  is_deleted: boolean;
  name: string;
  transaction_type_id: string;
  transaction_type?: TransactionTypeInfo;
  auto_number_type: AutoNumberType;
  counter_digit: number;
  is_suspended: boolean;
  opt_lock: number;
  details: TransactionNumberingDetail[];
}

// ============================================================================
// REQUEST DTOs
// ============================================================================

/**
 * Detail component for create/update requests
 */
export interface CreateTransactionNumberingDetailReq {
  sequence: number;
  component_type: ComponentType;
  static_value?: string | null;
}

/**
 * Request body for creating a transaction numbering
 */
export interface CreateTransactionNumberingRequest {
  name: string;
  transaction_type_id: string;
  auto_number_type: AutoNumberType;
  counter_digit: number;
  details: CreateTransactionNumberingDetailReq[];
}

/**
 * Request body for updating a transaction numbering
 */
export interface UpdateTransactionNumberingRequest {
  name?: string;
  auto_number_type?: AutoNumberType;
  counter_digit?: number;
  is_suspended?: boolean;
  details?: CreateTransactionNumberingDetailReq[];
}

// ============================================================================
// SPECIAL REQUEST/RESPONSE DTOs
// ============================================================================

/**
 * Request to preview a numbering format
 */
export interface PreviewFormatRequest {
  name: string;
  auto_number_type: AutoNumberType;
  counter_digit: number;
  details: CreateTransactionNumberingDetailReq[];
  sample_date: string; // ISO date string
}

/**
 * Component preview showing how each part contributes
 */
export interface ComponentPreview {
  sequence: number;
  component_type: ComponentType;
  value: string;
}

/**
 * Response from preview format
 */
export interface PreviewFormatResponse {
  formatted_number: string;
  components: ComponentPreview[];
}

/**
 * Request to generate a transaction number
 */
export interface GenerateNumberRequest {
  transaction_date: string; // ISO date string
}

/**
 * Response from generate number
 */
export interface GenerateNumberResponse {
  formatted_number: string;
  counter_value: number;
  period_year: number;
  period_month: number;
}

// ============================================================================
// DROPDOWN & MINIMAL DTOs
// ============================================================================

/**
 * Minimal DTO for dropdown selection
 */
export interface TransactionNumberingDropdown {
  id: number;
  name: string;
}

// ============================================================================
// QUERY PARAMETERS
// ============================================================================

/**
 * Query parameters for listing transaction numberings
 */
export interface TransactionNumberingQueryParams {
  page?: number;
  per_page?: number | 'all';
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  include_deleted?: boolean;
  only_deleted?: boolean;
  only_suspended?: boolean;
  only_active?: boolean;
}

// ============================================================================
// BULK OPERATIONS
// ============================================================================

/**
 * Bulk create request
 */
export interface BulkCreateTransactionNumberingRequest {
  items: CreateTransactionNumberingRequest[];
}

/**
 * Bulk update request
 */
export interface BulkUpdateTransactionNumberingRequest {
  items: Array<{
    id: number;
    data: UpdateTransactionNumberingRequest;
  }>;
}

/**
 * Bulk action request (for delete/restore/suspend/activate)
 */
export interface BulkActionTransactionNumberingRequest {
  ids: number[];
}

// ============================================================================
// COUNTERS & MONITORING
// ============================================================================

/**
 * Transaction Counter Info
 */
export interface TransactionCounter {
  numbering_id: number;
  numbering_name: string;
  period_year: number;
  period_month: number;
  last_position: number;
  next_number: string;
}

/**
 * Response for Get Counters
 */
export interface GetCountersResponse {
  counters: TransactionCounter[];
}

/**
 * Transaction Usage Info
 */
export interface TransactionUsage {
  transaction_number: string;
  transaction_date: string;
  description: string;
  status: string;
}

/**
 * Request body for updating counter
 */
export interface UpdateCounterRequest {
  period_year: number;
  period_month: number;
  new_position: number;
}
