/**
 * Journal Source Types
 * Based on MASTER_DATA_API.md Section 4.x
 */

// ============================================================================
// REQUEST TYPES
// ============================================================================

/**
 * Create Journal Source Request Payload
 * POST /journalsource
 */
export interface CreateJournalSourceRequest {
  module: string;
  description: string;
}

/**
 * Update Journal Source Request Payload
 * PUT /journalsource/:id
 */
export interface UpdateJournalSourceRequest {
  module?: string;
  description?: string;
}

/**
 * Update Journal Source with ID (for hooks)
 */
export interface UpdateJournalSourcePayload extends UpdateJournalSourceRequest {
  id: number;
}

// ============================================================================
// RESPONSE TYPES
// ============================================================================

/**
 * Journal Source Entity (API Response)
 */
export interface JournalSource {
  id: number;
  module: string;
  description: string;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  // Extended fields (may be present in some responses)
  tenant_id?: number;
  transaction_types?: Array<{ id: number; name: string }>;
  is_system?: boolean;
  can_remove?: boolean;
  is_active?: boolean;
  created_by?: string;
  updated_by?: string;
}

/**
 * Journal Source Dropdown Item
 * GET /journalsource/dropdown
 */
export interface JournalSourceDropdown {
  id: number;
  module: string;
}

/**
 * Journal Source Mini (for references)
 */
export interface JournalSourceMini {
  id: number;
  module: string;
}

// ============================================================================
// FORM TYPES (Frontend-only)
// ============================================================================

/**
 * Journal Source Form Data (for form inputs)
 */
export interface JournalSourceFormData {
  module: string;
  description: string;
}

/**
 * Initial state for Journal Source form
 */
export const journalSourceInitialState: JournalSourceFormData = {
  module: '',
  description: '',
};

// ============================================================================
// BULK OPERATION TYPES
// ============================================================================

/**
 * Bulk Update Item
 * PUT /journalsource/bulk
 */
export interface BulkUpdateJournalSourceItem {
  id: number;
  data: UpdateJournalSourceRequest;
}

/**
 * Bulk Operation Response
 */
export interface BulkOperationResponse {
  total_requested: number;
  total_success: number;
  total_failed: number;
  results: Array<{
    id: number;
    success: boolean;
    error: string;
    data?: JournalSource;
  }>;
}

// ============================================================================
// LEGACY EXPORTS (for backwards compatibility)
// ============================================================================

/** @deprecated Use JournalSourceFormData instead */
export type JournalSourceProperty = JournalSourceFormData;

/** @deprecated Use CreateJournalSourceRequest instead */
export type CreateJournalSourcePayload = CreateJournalSourceRequest;

// Common Journal Source Modules
export const JOURNAL_SOURCE_MODULES = {
  SALES: 'SALES',
  PURCHASE: 'PURCHASE',
  INVENTORY: 'INVENTORY',
  CASH_BANK: 'CASH_BANK',
  PAYROLL: 'PAYROLL',
  DEPRECIATION: 'DEPRECIATION',
  CLOSING: 'CLOSING',
} as const;

export type JournalSourceModule =
  (typeof JOURNAL_SOURCE_MODULES)[keyof typeof JOURNAL_SOURCE_MODULES];

// Legacy code aliases
export const JOURNAL_SOURCE_CODES = JOURNAL_SOURCE_MODULES;

export type JournalSourceCode = JournalSourceModule;
