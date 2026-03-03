/**
 * Numbering Property (Form Data)
 * Simplified interface for form inputs
 */
export interface NumberingProperty {
  name: string | null;
  prefix: string | null;
  type: string | null;
  digit_counter: number;
  component: string | null;
  transaction_type_id: number | null;
  is_active: boolean;
}

/**
 * Numbering Entity (Full Data)
 * Complete entity with metadata and relationships
 */
export interface Numbering extends NumberingProperty {
  id: number;
  tenant_id?: number;
  is_deleted?: boolean;
  transaction_type_name?: string;
  created_at?: string | Date;
  updated_at?: string | Date;
}

/**
 * Numbering Dropdown Item
 */
export interface NumberingDropdown {
  id: number;
  name: string;
  prefix: string;
  component: string;
}

/**
 * Initial state for Numbering form
 */
export const NumberingInitialState: NumberingProperty = {
  name: '',
  prefix: '',
  type: 'Auto',
  digit_counter: 6,
  component: null,
  transaction_type_id: null,
  is_active: true,
};

// Numbering Types
export const NUMBERING_TYPES = {
  AUTO: 'Auto',
  MANUAL: 'Manual',
} as const;

export type NumberingType =
  (typeof NUMBERING_TYPES)[keyof typeof NUMBERING_TYPES];

// Supported placeholder patterns
export const NUMBERING_PLACEHOLDERS = {
  YYYY: '{YYYY}', // Full year (2024)
  YY: '{YY}', // Short year (24)
  MM: '{MM}', // Month with leading zero (01-12)
  DD: '{DD}', // Day with leading zero (01-31)
} as const;

/**
 * Generates a preview of the numbering format
 * @example generateNumberPreview('INV-{YYYY}-{MM}-', 6, 1) => 'INV-2024-01-000001'
 */
export function generateNumberPreview(
  prefix: string,
  digitCounter: number,
  nextNumber: number = 1,
): string {
  const paddedNumber = String(nextNumber).padStart(digitCounter, '0');
  return `${prefix}${paddedNumber}`;
}
