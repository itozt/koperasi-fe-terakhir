import { JournalProperty } from './journal';

// ============================================================================
// VALIDATION ERROR TYPE
// ============================================================================

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validate journal form data before submission
 * Returns array of validation errors (empty array if valid)
 */
export function validateJournalForm(data: JournalProperty): ValidationError[] {
  const errors: ValidationError[] = [];

  // ----------------------------------------
  // Header Validations
  // ----------------------------------------

  if (!data.trans_date) {
    errors.push({
      field: 'trans_date',
      message: 'Transaction date is required',
      severity: 'error',
    });
  }

  // Check if date is in the future
  if (data.trans_date) {
    const transDate = new Date(data.trans_date);
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    if (transDate > today) {
      errors.push({
        field: 'trans_date',
        message: 'Transaction date cannot be in the future',
        severity: 'warning',
      });
    }
  }

  // ----------------------------------------
  // Details Validations
  // ----------------------------------------

  if (!data.details || data.details.length === 0) {
    errors.push({
      field: 'details',
      message: 'At least one journal line is required',
      severity: 'error',
    });
  } else if (data.details.length < 2) {
    errors.push({
      field: 'details',
      message:
        'Minimum 2 journal lines required (at least one debit and one credit)',
      severity: 'error',
    });
  }

  // Validate individual lines
  data.details.forEach((detail, index) => {
    // Skip completely empty lines (no account selected)
    const hasAccount = detail.account_id || detail.coa_id;

    const debitAmount =
      parseFloat(detail.debit_amount || '0') || Number(detail.debit || 0);
    const creditAmount =
      parseFloat(detail.credit_amount || '0') || Number(detail.credit || 0);

    const hasAmount = debitAmount > 0 || creditAmount > 0;

    // Skip validation if line is completely empty (no account and no amount)
    if (!hasAccount && !hasAmount) {
      return;
    }

    // If line has amount but no account, that's an error
    if (!hasAccount && hasAmount) {
      errors.push({
        field: `details[${index}].account_id`,
        message: `Line ${index + 1}: Account is required`,
        severity: 'error',
      });
      return;
    }

    // If line has account but no amount, that's an error
    if (hasAccount && debitAmount === 0 && creditAmount === 0) {
      errors.push({
        field: `details[${index}].amount`,
        message: `Line ${index + 1}: Either debit or credit must be greater than zero`,
        severity: 'error',
      });
    }

    if (debitAmount > 0 && creditAmount > 0) {
      errors.push({
        field: `details[${index}].amount`,
        message: `Line ${index + 1}: Cannot have both debit and credit amounts`,
        severity: 'error',
      });
    }

    if (debitAmount < 0 || creditAmount < 0) {
      errors.push({
        field: `details[${index}].amount`,
        message: `Line ${index + 1}: Amounts cannot be negative`,
        severity: 'error',
      });
    }
  });

  // ----------------------------------------
  // Balance Check
  // ----------------------------------------

  const totalDebit = data.details.reduce(
    (sum, detail) =>
      sum +
      (parseFloat(detail.debit_amount || '0') || Number(detail.debit || 0)),
    0,
  );

  const totalCredit = data.details.reduce(
    (sum, detail) =>
      sum +
      (parseFloat(detail.credit_amount || '0') || Number(detail.credit || 0)),
    0,
  );

  const difference = Math.abs(totalDebit - totalCredit);

  if (difference > 0.01) {
    errors.push({
      field: 'balance',
      message: `Journal is not balanced. Debit: ${totalDebit.toFixed(2)}, Credit: ${totalCredit.toFixed(2)}, Difference: ${difference.toFixed(2)}`,
      severity: 'error',
    });
  }

  // ----------------------------------------
  // Documents Validations
  // ----------------------------------------

  data.documents?.forEach((doc, index) => {
    if (!doc.cloudinary_public_id) {
      errors.push({
        field: `documents[${index}].cloudinary_public_id`,
        message: `Document ${index + 1}: Public ID is required`,
        severity: 'error',
      });
    }

    if (!doc.cloudinary_url) {
      errors.push({
        field: `documents[${index}].cloudinary_url`,
        message: `Document ${index + 1}: URL is required`,
        severity: 'error',
      });
    }

    if (!doc.original_filename) {
      errors.push({
        field: `documents[${index}].original_filename`,
        message: `Document ${index + 1}: Filename is required`,
        severity: 'error',
      });
    }

    if (!doc.file_type) {
      errors.push({
        field: `documents[${index}].file_type`,
        message: `Document ${index + 1}: File type is required`,
        severity: 'error',
      });
    }

    if (!doc.file_size || doc.file_size <= 0) {
      errors.push({
        field: `documents[${index}].file_size`,
        message: `Document ${index + 1}: Invalid file size`,
        severity: 'error',
      });
    }

    // File size limit (50MB)
    const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB in bytes
    if (doc.file_size > MAX_FILE_SIZE) {
      errors.push({
        field: `documents[${index}].file_size`,
        message: `Document ${index + 1}: File size exceeds 50MB limit`,
        severity: 'error',
      });
    }
  });

  return errors;
}

/**
 * Check if journal form has any errors
 */
export function hasValidationErrors(errors: ValidationError[]): boolean {
  return errors.some(err => err.severity === 'error');
}

/**
 * Get only error-level validations
 */
export function getErrors(errors: ValidationError[]): ValidationError[] {
  return errors.filter(err => err.severity === 'error');
}

/**
 * Get only warning-level validations
 */
export function getWarnings(errors: ValidationError[]): ValidationError[] {
  return errors.filter(err => err.severity === 'warning');
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(errors: ValidationError[]): string {
  return errors.map(err => `• ${err.message}`).join('\n');
}
