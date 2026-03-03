// ============================================================================
// COA (Chart of Accounts / gl_accounts) Types
// Based on gl_accounts SQL Schema
// ============================================================================

import { AccountType } from './account_type';

// ============================================================================
// MAIN INTERFACE - Matches gl_accounts table
// ============================================================================

export interface Coa {
  // IDENTITAS UTAMA
  id: number;
  pkid?: number;
  account_no: string; // VARCHAR(50), e.g. "111.000-00"
  name: string; // VARCHAR(255)
  description?: string | null; // TEXT, optional memo

  // KLASIFIKASI & LOGIC
  account_type_id: string; // FK to account_types.id (e.g. "CASH_BANK")
  currency_id: number; // FK to currencies
  is_fiscal: boolean; // Tax correction flag

  // HIERARKI (TREE STRUCTURE)
  parent_id: number | null; // Self-join, NULL if root
  depth_level: number; // 0, 1, 2, 3... for indentation
  is_header: boolean; // True = parent node, cannot be journaled

  // LOGIC KHUSUS ACCURATE (CASH/BANK)
  auto_number_id?: number | null; // ID format penomoran voucher

  // SALDO & TANGGAL
  current_balance: number | string; // Running balance
  opening_balance: number | string; // Initial balance
  as_of_date?: string | null; // Opening balance date
  can_edit_opening_balance: boolean;

  // STATUS
  is_suspended: boolean; // Account frozen/inactive
  created_at: string;
  updated_at: string;
  is_deleted?: boolean;

  // EXPANDED RELATIONS (from API joins)
  account_type?: AccountType;
  currency?: CurrencyMini;
  parent?: CoaMini | null;
}

// ============================================================================
// MINI INTERFACES - For dropdowns and relations
// ============================================================================

export interface CoaMini {
  id: number;
  account_no: string;
  name: string;
  depth_level?: number;
  is_header?: boolean;
}

export interface CoaDropdownItem {
  id: number;
  account_no: string;
  name: string;
  depth_level: number;
  is_header: boolean;
  account_type_id: string;
  // For display with indentation
  display_name: string; // Generated: "    111.100-00 - Kas Kecil"
}

export interface CurrencyMini {
  id: number;
  code: string;
  name?: string;
  symbol?: string;
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

export interface CreateCoaPayload {
  account_no: string;
  name: string;
  description?: string | null;
  account_type_id: string;
  currency_id: number;
  is_fiscal?: boolean;
  parent_id?: number | null;
  is_header?: boolean;
  opening_balance?: number;
  as_of_date?: string | null;
}

export interface UpdateCoaPayload extends Partial<CreateCoaPayload> {
  id: number;
  is_suspended?: boolean;
}

export interface CoaListFilters {
  page?: number;
  per_page?: number;
  search?: string;
  account_type_id?: string;
  parent_id?: number | null;
  is_header?: boolean;
  is_suspended?: boolean;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

// ============================================================================
// INITIAL STATE - For form defaults
// ============================================================================

export const coaInitialState: Partial<Coa> = {
  account_no: '',
  name: '',
  description: null,
  account_type_id: 'OTHER_ASSET',
  currency_id: 50, // Default IDR
  is_fiscal: false,
  parent_id: null,
  depth_level: 0,
  is_header: false,
  auto_number_id: null,
  current_balance: 0,
  opening_balance: 0,
  as_of_date: null,
  can_edit_opening_balance: true,
  is_suspended: false,
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Generate indented display name for dropdown
 * @param coa - COA item
 * @returns Formatted string like "    1101.01 - Kas Kecil"
 */
export function formatCoaDisplayName(coa: {
  account_no: string;
  name: string;
  depth_level: number;
}): string {
  const indent = '    '.repeat(coa.depth_level);
  return `${indent}${coa.account_no} - ${coa.name}`;
}

/**
 * Check if account can be used in journal entries
 * (Only non-header, non-suspended accounts can be journaled)
 */
export function canJournal(coa: Coa): boolean {
  return !coa.is_header && !coa.is_suspended;
}

/**
 * Format balance with currency
 */
export const formatBalance = (amount: number | string): string => {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

// ============================================================================
// SMART FORM HELPERS
// ============================================================================

/**
 * Account type prefixes for auto-numbering
 */
const ACCOUNT_TYPE_PREFIXES: Record<string, string> = {
  CASH_BANK: '11',
  ACCOUNT_RECEIVABLE: '12',
  INVENTORY: '13',
  OTHER_CURRENT_ASSET: '14',
  FIXED_ASSET: '15',
  ACCUMULATED_DEPRECIATION: '16',
  OTHER_ASSET: '17',
  ACCOUNT_PAYABLE: '21',
  OTHER_CURRENT_LIABILITY: '22',
  LONG_TERM_LIABILITY: '23',
  EQUITY: '31',
  REVENUE: '41',
  COGS: '51',
  EXPENSE: '61',
  OTHER_EXPENSE: '62',
  OTHER_INCOME: '42',
};

/**
 * Currency-eligible account types (can have non-IDR currency)
 */
export const CURRENCY_EDITABLE_TYPES = [
  'CASH_BANK',
  'ACCOUNT_RECEIVABLE',
  'ACCOUNT_PAYABLE',
  'OTHER_CURRENT_LIABILITY',
];

/**
 * Generate smart account number
 * @param params - Generation parameters
 * @returns Generated account number (e.g., "1101" or "1101.01")
 */
export function generateSmartNumber(params: {
  accountType: string;
  parentAccountNo?: string;
  existingNumbers: string[];
}): string {
  const { accountType, parentAccountNo, existingNumbers } = params;

  // Get base prefix from account type
  const prefix = ACCOUNT_TYPE_PREFIXES[accountType] || '99';

  // Case 1: Sub-account (has parent)
  if (parentAccountNo) {
    // Extract base parent number (before any dot)
    const parentBase = parentAccountNo.split('.')[0];

    // Find existing sub-accounts under this parent
    const siblingNumbers = existingNumbers
      .filter(num => num.startsWith(parentBase + '.'))
      .map(num => {
        const parts = num.split('.');
        return parts.length > 1 ? parseInt(parts[1], 10) : 0;
      })
      .filter(n => !isNaN(n));

    // Get next suffix number
    const maxSuffix =
      siblingNumbers.length > 0 ? Math.max(...siblingNumbers) : 0;
    const nextSuffix = (maxSuffix + 1).toString().padStart(2, '0');

    return `${parentBase}.${nextSuffix}`;
  }

  // Case 2: Root account (no parent)
  // Find existing accounts with this prefix
  const prefixNumbers = existingNumbers
    .filter(num => num.startsWith(prefix) && !num.includes('.'))
    .map(num => parseInt(num, 10))
    .filter(n => !isNaN(n));

  // Get next number in sequence
  if (prefixNumbers.length === 0) {
    return `${prefix}01`; // First account: 1101, 1201, etc.
  }

  const maxNum = Math.max(...prefixNumbers);
  const nextNum = maxNum + 1;

  return nextNum.toString().padStart(4, '0');
}

/**
 * Validate parent-child relationship
 */
export function validateParentChild(params: {
  childId?: number;
  parentId: number;
  childAccountType: string;
  allAccounts: {
    id: number;
    parent_id?: number | null;
    account_type_id: string;
    depth_level?: number;
  }[];
}): { valid: boolean; error?: string } {
  const { childId, parentId, childAccountType, allAccounts } = params;

  // Find parent account
  const parent = allAccounts.find(a => a.id === parentId);
  if (!parent) {
    return { valid: false, error: 'Parent account not found' };
  }

  // Check 1: Same account type
  if (parent.account_type_id !== childAccountType) {
    return { valid: false, error: 'parent_type_mismatch' };
  }

  // Check 2: Circular reference (parent cannot be child's descendant)
  if (childId) {
    const descendants = getDescendants(childId, allAccounts);
    if (descendants.some(d => d.id === parentId)) {
      return { valid: false, error: 'circular_reference_error' };
    }
  }

  // Check 3: Depth limit (max 5 levels: 0, 1, 2, 3, 4)
  const parentDepth = parent.depth_level || 0;
  if (parentDepth >= 4) {
    return { valid: false, error: 'max_depth_exceeded' };
  }

  return { valid: true };
}

/**
 * Get all descendants of an account
 */
function getDescendants(
  accountId: number,
  allAccounts: { id: number; parent_id?: number | null }[],
): { id: number; parent_id?: number | null }[] {
  const descendants: { id: number; parent_id?: number | null }[] = [];
  const queue = [accountId];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    const children = allAccounts.filter(a => a.parent_id === currentId);

    descendants.push(...children);
    queue.push(...children.map(c => c.id));
  }

  return descendants;
}

/**
 * Generate suggested root account number (SUGGESTION MODE)
 * User can edit this number - it's just a helpful starting point
 * @param accountType - Account type ID
 * @param existingNumbers - Array of existing account numbers
 * @returns Suggested account number (e.g., "1104")
 */
export function generateSuggestedRootNumber(
  accountType: string,
  existingNumbers: string[],
): string {
  const prefix = ACCOUNT_TYPE_PREFIXES[accountType] || '99';

  // Find existing accounts with this prefix (root accounts only, no dots)
  const prefixNumbers = existingNumbers
    .filter(num => num.startsWith(prefix) && !num.includes('.'))
    .map(num => parseInt(num, 10))
    .filter(n => !isNaN(n));

  // Get next number in sequence
  if (prefixNumbers.length === 0) {
    return `${prefix}01`; // First account: 1101, 1201, etc.
  }

  const maxNum = Math.max(...prefixNumbers);
  const nextNum = maxNum + 1;

  return nextNum.toString().padStart(4, '0');
}

/**
 * Generate child account number (AUTO-GENERATOR MODE)
 * This number is calculated and field should be disabled
 * @param parentAccountNo - Parent account number (e.g., "1101")
 * @param existingNumbers - Array of existing account numbers
 * @returns Generated child account number (e.g., "1101.03")
 */
export function generateChildNumber(
  parentAccountNo: string,
  existingNumbers: string[],
): string {
  // Extract base parent number (before any dot)
  const parentBase = parentAccountNo.split('.')[0];

  // Find existing sub-accounts under this parent
  const siblingNumbers = existingNumbers
    .filter(num => num.startsWith(parentBase + '.'))
    .map(num => {
      const parts = num.split('.');
      return parts.length > 1 ? parseInt(parts[1], 10) : 0;
    })
    .filter(n => !isNaN(n));

  // Get next suffix number
  const maxSuffix = siblingNumbers.length > 0 ? Math.max(...siblingNumbers) : 0;
  const nextSuffix = (maxSuffix + 1).toString().padStart(2, '0');

  return `${parentBase}.${nextSuffix}`;
}

/**
 * Validate account number format
 * Allows only numbers, dots, and hyphens
 * @param accountNo - Account number to validate
 * @returns true if valid format
 */
export function validateAccountNumberFormat(accountNo: string): boolean {
  if (accountNo === 'AUTO') return true;
  const pattern = /^[0-9.-]+$/;
  return pattern.test(accountNo) && accountNo.length > 0;
}

/**
 * Validate sub-account prefix matches parent
 * @param childNo - Child account number
 * @param parentNo - Parent account number
 * @returns true if child number starts with parent number
 */
export function validateSubAccountPrefix(
  childNo: string,
  parentNo: string,
): boolean {
  return childNo.startsWith(parentNo);
}

/**
 * Check for circular reference in parent-child relationship
 * @param accountId - Current account ID (when editing)
 * @param parentId - Proposed parent ID
 * @param allAccounts - All COA accounts
 * @returns true if circular reference detected
 */
export function hasCircularReference(
  accountId: number,
  parentId: number,
  allAccounts: { id: number; parent_id?: number | null }[],
): boolean {
  // Cannot set account as its own parent
  if (accountId === parentId) {
    return true;
  }

  // Check if parent is a descendant of current account
  const descendants = getDescendants(accountId, allAccounts);
  return descendants.some(d => d.id === parentId);
}

/**
 * Validate account number format
 * Format: 1234 or 1234.56
 */
export function validateAccountNumber(accountNo: string): boolean {
  const pattern = /^\d{4}(\.\d{2})?$/;
  return pattern.test(accountNo);
}

/**
 * Check if account number is duplicate
 */
export function isDuplicateAccountNumber(
  accountNo: string,
  existingNumbers: string[],
  excludeId?: number,
  allAccounts?: { id: number; account_no: string }[],
): boolean {
  if (allAccounts && excludeId) {
    return allAccounts.some(
      a => a.account_no === accountNo && a.id !== excludeId,
    );
  }
  return existingNumbers.includes(accountNo);
}
