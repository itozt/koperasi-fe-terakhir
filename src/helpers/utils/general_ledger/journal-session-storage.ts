import { JournalProperty } from './journal';

// ============================================================================
// SESSION STORAGE KEYS
// ============================================================================

export const SESSION_KEYS = {
  // Single create/update operations
  JOURNAL_CREATE: 'journal_form_create',
  JOURNAL_UPDATE: (id: number) => `journal_form_update_${id}`,

  // Bulk operations
  JOURNAL_BULK_CREATE: 'journal_bulk_create_rows',
  JOURNAL_BULK_UPDATE: 'journal_bulk_update_rows',
  JOURNAL_BULK_CREATE_ROW: (index: number) =>
    `journal_bulk_create_row_${index}`,
  JOURNAL_BULK_UPDATE_ROW: (index: number) =>
    `journal_bulk_update_row_${index}`,
} as const;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Save journal form data to session storage
 */
export function saveJournalToSession(key: string, data: JournalProperty): void {
  try {
    if (typeof window === 'undefined') return;

    sessionStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      console.error(
        'Session storage quota exceeded. Clearing old journal data...',
      );
      // Clear old journal keys to make space
      clearOldJournalSessions();
      // Try again
      try {
        sessionStorage.setItem(key, JSON.stringify(data));
      } catch (retryError) {
        console.error(
          'Failed to save journal data even after cleanup:',
          retryError,
        );
      }
    } else {
      console.error('Error saving journal to session:', error);
    }
  }
}

/**
 * Load journal form data from session storage
 */
export function loadJournalFromSession(key: string): JournalProperty | null {
  try {
    if (typeof window === 'undefined') return null;

    const stored = sessionStorage.getItem(key);
    if (!stored) return null;

    const data = JSON.parse(stored) as JournalProperty;

    // Validate that the data has the required structure
    if (!data.details || !Array.isArray(data.details)) {
      console.warn('Invalid journal data in session storage, clearing...');
      clearJournalFromSession(key);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error loading journal from session:', error);
    clearJournalFromSession(key);
    return null;
  }
}

/**
 * Clear specific journal from session storage
 */
export function clearJournalFromSession(key: string): void {
  try {
    if (typeof window === 'undefined') return;
    sessionStorage.removeItem(key);
  } catch (error) {
    console.error('Error clearing journal from session:', error);
  }
}

/**
 * Clear all journal-related session storage
 */
export function clearAllJournalSessions(): void {
  try {
    if (typeof window === 'undefined') return;

    const keysToRemove: string[] = [];

    // Find all journal-related keys
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key?.startsWith('journal_')) {
        keysToRemove.push(key);
      }
    }

    // Remove them
    keysToRemove.forEach(key => sessionStorage.removeItem(key));
  } catch (error) {
    console.error('Error clearing all journal sessions:', error);
  }
}

/**
 * Clear old journal sessions (older than 24 hours)
 * This is a cleanup utility to prevent session storage buildup
 */
function clearOldJournalSessions(): void {
  try {
    if (typeof window === 'undefined') return;

    const keysToRemove: string[] = [];
    const now = Date.now();
    const ONE_DAY = 24 * 60 * 60 * 1000;

    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (!key?.startsWith('journal_')) continue;

      try {
        const stored = sessionStorage.getItem(key);
        if (!stored) continue;

        const data = JSON.parse(stored);
        // If data has a timestamp and it's older than 24 hours, mark for removal
        if (data._timestamp && now - data._timestamp > ONE_DAY) {
          keysToRemove.push(key);
        }
      } catch {
        // If we can't parse it, it's invalid, remove it
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => sessionStorage.removeItem(key));
  } catch (error) {
    console.error('Error clearing old journal sessions:', error);
  }
}

/**
 * Save bulk journal rows to session storage
 */
export function saveBulkJournalsToSession(
  baseKey: string,
  rows: JournalProperty[],
): void {
  try {
    if (typeof window === 'undefined') return;

    // Save master array
    sessionStorage.setItem(
      baseKey,
      JSON.stringify({
        count: rows.length,
        _timestamp: Date.now(),
      }),
    );

    // Save individual rows
    rows.forEach((row, index) => {
      const rowKey = `${baseKey}_row_${index}`;
      saveJournalToSession(rowKey, row);
    });
  } catch (error) {
    console.error('Error saving bulk journals to session:', error);
  }
}

/**
 * Load bulk journal rows from session storage
 */
export function loadBulkJournalsFromSession(
  baseKey: string,
): JournalProperty[] {
  try {
    if (typeof window === 'undefined') return [];

    const masterData = sessionStorage.getItem(baseKey);
    if (!masterData) return [];

    const { count } = JSON.parse(masterData) as {
      count: number;
      _timestamp: number;
    };

    const rows: JournalProperty[] = [];
    for (let i = 0; i < count; i++) {
      const rowKey = `${baseKey}_row_${i}`;
      const row = loadJournalFromSession(rowKey);
      if (row) {
        rows.push(row);
      }
    }

    return rows;
  } catch (error) {
    console.error('Error loading bulk journals from session:', error);
    return [];
  }
}

/**
 * Clear bulk journal rows from session storage
 */
export function clearBulkJournalsFromSession(baseKey: string): void {
  try {
    if (typeof window === 'undefined') return;

    const masterData = sessionStorage.getItem(baseKey);
    if (masterData) {
      const { count } = JSON.parse(masterData) as { count: number };

      // Clear individual rows
      for (let i = 0; i < count; i++) {
        const rowKey = `${baseKey}_row_${i}`;
        clearJournalFromSession(rowKey);
      }
    }

    // Clear master key
    sessionStorage.removeItem(baseKey);
  } catch (error) {
    console.error('Error clearing bulk journals from session:', error);
  }
}
