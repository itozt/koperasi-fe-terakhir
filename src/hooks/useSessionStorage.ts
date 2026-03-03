/* eslint-disable no-console */
import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook for managing session storage with TypeScript safety
 * Automatically handles JSON serialization/deserialization
 */
export function useSessionStorage<T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((prevValue: T) => T)) => void, () => void] {
  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.sessionStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error loading session storage key "${key}":`, error);
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that persists to sessionStorage
  const setValue = useCallback(
    (value: T | ((prevValue: T) => T)) => {
      try {
        setStoredValue(prevStoredValue => {
          const valueToStore =
            value instanceof Function ? value(prevStoredValue) : value;

          if (typeof window !== 'undefined') {
            window.sessionStorage.setItem(key, JSON.stringify(valueToStore));
          }

          return valueToStore;
        });
      } catch (error) {
        // Handle quota exceeded error
        if (
          error instanceof DOMException &&
          error.name === 'QuotaExceededError'
        ) {
          console.error('Session storage quota exceeded');
          // Optionally clear old keys or notify user
        } else {
          console.warn(`Error saving to session storage key "${key}":`, error);
        }
      }
    },
    [key],
  );

  // Clear function
  const clearValue = useCallback(() => {
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(key);
      }
      setStoredValue(initialValue);
    } catch (error) {
      console.warn(`Error clearing session storage key "${key}":`, error);
    }
  }, [key, initialValue]);

  // Update stored value when key changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const item = window.sessionStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item) as T);
      }
    } catch (error) {
      console.warn(`Error reading session storage key "${key}":`, error);
    }
  }, [key]);

  return [storedValue, setValue, clearValue];
}
