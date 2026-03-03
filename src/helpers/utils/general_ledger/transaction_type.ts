/**
 * Transaction Type Property (Form Data)
 * Simplified interface for form inputs
 */
export interface TransactionTypeProperty {
  name: string | null;
  journal_source_id: number | null;
}

/**
 * Transaction Type Entity (Full Data)
 * Complete entity with metadata and relationships
 */
export interface TransactionType extends TransactionTypeProperty {
  id: number;
  tenant_id?: number;
  is_deleted?: boolean;
  journal_source_name?: string;
  journal_source?: {
    id: number;
    module: string;
    description: string;
  };
  created_at?: string | Date;
  updated_at?: string | Date;
}

/**
 * Initial state for Transaction Type form
 */
export const TransactionTypeInitialState: TransactionTypeProperty = {
  name: null,
  journal_source_id: null,
};

// Common Transaction Type Names
export const TRANSACTION_TYPE_NAMES = {
  GENERAL: 'General',
  ADJUSTMENT: 'Adjustment',
  OPENING_BALANCE: 'Opening Balance',
  CLOSING_ENTRY: 'Closing Entry',
} as const;

export type TransactionTypeName =
  (typeof TRANSACTION_TYPE_NAMES)[keyof typeof TRANSACTION_TYPE_NAMES];
