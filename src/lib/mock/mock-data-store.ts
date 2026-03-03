/**
 * MockDataStore - Core class for mock data with localStorage persistence
 *
 * Features:
 * - Generic CRUD operations for any entity type
 * - localStorage persistence (survives page reload)
 * - Pagination support
 * - Search/filter support
 * - Soft delete support
 */

import type { BaseEntity, PaginatedResponse, QueryOptions } from './types';

// ============================================================================
// STORAGE UTILITIES
// ============================================================================

const STORAGE_PREFIX = 'mock_data_';

function getStorageKey(collectionKey: string): string {
  return `${STORAGE_PREFIX}${collectionKey}`;
}

function safeJsonParse<T>(value: string | null, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

// ============================================================================
// MOCK DATA STORE CLASS
// ============================================================================

export class MockDataStore {
  private static instance: MockDataStore | null = null;
  private memoryCache: Map<string, BaseEntity[]> = new Map();

  private constructor() {
    // Private constructor for singleton
  }

  /** Get singleton instance */
  static getInstance(): MockDataStore {
    if (!MockDataStore.instance) {
      MockDataStore.instance = new MockDataStore();
    }
    return MockDataStore.instance;
  }

  /** Reset instance (for testing) */
  static resetInstance(): void {
    MockDataStore.instance = null;
  }

  // --------------------------------------------------------------------------
  // COLLECTION OPERATIONS
  // --------------------------------------------------------------------------

  /**
   * Get entire collection from storage
   */
  getCollection<T extends BaseEntity>(collectionKey: string): T[] {
    // Check memory cache first
    if (this.memoryCache.has(collectionKey)) {
      return this.memoryCache.get(collectionKey) as T[];
    }

    // Load from localStorage
    if (typeof window !== 'undefined') {
      const storageKey = getStorageKey(collectionKey);
      const raw = window.localStorage.getItem(storageKey);
      const data = safeJsonParse<T[]>(raw, []);
      this.memoryCache.set(collectionKey, data);
      return data;
    }

    return [];
  }

  /**
   * Set entire collection to storage
   */
  setCollection<T extends BaseEntity>(collectionKey: string, data: T[]): void {
    this.memoryCache.set(collectionKey, data);

    if (typeof window !== 'undefined') {
      const storageKey = getStorageKey(collectionKey);
      window.localStorage.setItem(storageKey, JSON.stringify(data));
    }
  }

  /**
   * Clear a collection
   */
  clearCollection(collectionKey: string): void {
    this.memoryCache.delete(collectionKey);

    if (typeof window !== 'undefined') {
      const storageKey = getStorageKey(collectionKey);
      window.localStorage.removeItem(storageKey);
    }
  }

  /**
   * Seed collection with initial data (only if empty)
   */
  seedCollection<T extends BaseEntity>(
    collectionKey: string,
    seedData: T[],
    force = false,
  ): void {
    const existing = this.getCollection<T>(collectionKey);
    if (existing.length === 0 || force) {
      this.setCollection(collectionKey, seedData);
    }
  }

  // --------------------------------------------------------------------------
  // CRUD OPERATIONS
  // --------------------------------------------------------------------------

  /**
   * Get single item by ID
   */
  getById<T extends BaseEntity>(
    collectionKey: string,
    id: string | number,
  ): T | undefined {
    const collection = this.getCollection<T>(collectionKey);
    return collection.find(item => String(item.id) === String(id));
  }

  /**
   * Create a new item
   */
  create<T extends BaseEntity>(
    collectionKey: string,
    data: Omit<T, 'id' | 'created_at' | 'updated_at'>,
  ): T {
    const collection = this.getCollection<T>(collectionKey);

    // Generate new ID (max ID + 1, or timestamp-based string)
    const maxId = collection.reduce((max, item) => {
      const itemId =
        typeof item.id === 'number' ? item.id : parseInt(String(item.id), 10);
      return isNaN(itemId) ? max : Math.max(max, itemId);
    }, 0);

    const newId = maxId + 1;
    const now = new Date().toISOString();

    const newItem = {
      ...data,
      id: newId,
      created_at: now,
      updated_at: now,
      is_deleted: false,
    } as T;

    collection.push(newItem);
    this.setCollection(collectionKey, collection);

    return newItem;
  }

  /**
   * Update an existing item
   */
  update<T extends BaseEntity>(
    collectionKey: string,
    id: string | number,
    data: Partial<T>,
  ): T | undefined {
    const collection = this.getCollection<T>(collectionKey);
    const index = collection.findIndex(item => String(item.id) === String(id));

    if (index === -1) {
      return undefined;
    }

    const now = new Date().toISOString();
    const updatedItem = {
      ...collection[index],
      ...data,
      id: collection[index].id, // Prevent ID change
      updated_at: now,
    };

    collection[index] = updatedItem;
    this.setCollection(collectionKey, collection);

    return updatedItem;
  }

  /**
   * Soft delete an item (set is_deleted = true)
   */
  softDelete<T extends BaseEntity>(
    collectionKey: string,
    id: string | number,
  ): boolean {
    const result = this.update<T>(collectionKey, id, {
      is_deleted: true,
    } as Partial<T>);
    return result !== undefined;
  }

  /**
   * Hard delete an item (permanently remove from collection)
   */
  hardDelete(collectionKey: string, id: string | number): boolean {
    const collection = this.getCollection(collectionKey);
    const initialLength = collection.length;
    const filtered = collection.filter(item => String(item.id) !== String(id));

    if (filtered.length < initialLength) {
      this.setCollection(collectionKey, filtered);
      return true;
    }

    return false;
  }

  /**
   * Restore a soft-deleted item
   */
  restore<T extends BaseEntity>(
    collectionKey: string,
    id: string | number,
  ): T | undefined {
    return this.update<T>(collectionKey, id, {
      is_deleted: false,
    } as Partial<T>);
  }

  // --------------------------------------------------------------------------
  // QUERY OPERATIONS
  // --------------------------------------------------------------------------

  /**
   * Query collection with pagination, filtering, and sorting
   */
  query<T extends BaseEntity>(
    collectionKey: string,
    options: QueryOptions = {},
  ): PaginatedResponse<T> {
    const {
      page = 1,
      per_page = 10,
      search,
      sort_by,
      sort_order = 'asc',
      include_deleted = false,
      only_deleted = false,
    } = options;

    let collection = this.getCollection<T>(collectionKey);

    // Filter by deleted status
    if (only_deleted) {
      collection = collection.filter(item => item.is_deleted === true);
    } else if (!include_deleted) {
      collection = collection.filter(item => item.is_deleted !== true);
    }

    // Apply generic filters (exact match)
    const { filters } = options;
    if (filters && typeof filters === 'object') {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          collection = collection.filter(item => {
            const itemValue = (item as unknown as Record<string, unknown>)[key];
            return itemValue === value;
          });
        }
      });
    }

    // Search filter (searches all string fields)
    if (search && search.trim()) {
      const searchLower = search.toLowerCase().trim();
      collection = collection.filter(item => {
        return Object.values(item).some(value => {
          if (typeof value === 'string') {
            return value.toLowerCase().includes(searchLower);
          }
          if (typeof value === 'number') {
            return String(value).includes(searchLower);
          }
          return false;
        });
      });
    }

    // Sort
    if (sort_by) {
      collection = [...collection].sort((a, b) => {
        const aVal = (a as Record<string, unknown>)[sort_by];
        const bVal = (b as Record<string, unknown>)[sort_by];

        if (aVal === undefined || aVal === null) return 1;
        if (bVal === undefined || bVal === null) return -1;

        let comparison = 0;
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          comparison = aVal.localeCompare(bVal);
        } else if (typeof aVal === 'number' && typeof bVal === 'number') {
          comparison = aVal - bVal;
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }

        return sort_order === 'desc' ? -comparison : comparison;
      });
    }

    // Pagination
    const total = collection.length;

    // Handle per_page = -1 (fetch all records)
    if (per_page <= 0) {
      return {
        data: collection,
        meta: {
          page: 1,
          per_page: total,
          total,
          total_pages: 1,
        },
      };
    }

    const total_pages = Math.ceil(total / per_page);
    const startIndex = (page - 1) * per_page;
    const endIndex = startIndex + per_page;
    const paginatedData = collection.slice(startIndex, endIndex);

    return {
      data: paginatedData,
      meta: {
        page,
        per_page,
        total,
        total_pages,
      },
    };
  }
}

// Export singleton instance
export const mockDataStore = MockDataStore.getInstance();
