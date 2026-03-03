/**
 * Mock Data Library - Type Definitions
 * Shared types for mock data store and providers
 */

// ============================================================================
// PAGINATION & QUERY TYPES
// ============================================================================

export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface QueryOptions {
  page?: number;
  per_page?: number;
  search?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  include_deleted?: boolean;
  only_deleted?: boolean;
  [key: string]: unknown;
}

// ============================================================================
// ENTITY BASE TYPES
// ============================================================================

export interface BaseEntity {
  id: string | number;
  created_at?: string;
  updated_at?: string;
  is_deleted?: boolean;
}

// ============================================================================
// DATA PROVIDER INTERFACE (DI Abstraction)
// ============================================================================

export interface DataProvider<T extends BaseEntity> {
  /** Get all items with optional filters and pagination */
  getAll(filters?: QueryOptions): Promise<PaginatedResponse<T>>;

  /** Get single item by ID */
  getById(id: string | number): Promise<T | null>;

  /** Create a new item */
  create(data: Omit<T, 'id' | 'created_at' | 'updated_at'>): Promise<T>;

  /** Update an existing item */
  update(id: string | number, data: Partial<T>): Promise<T>;

  /** Delete an item (soft delete by default) */
  delete(id: string | number): Promise<void>;

  /** Hard delete - permanently remove item */
  hardDelete?(id: string | number): Promise<void>;

  /** Restore a soft-deleted item */
  restore?(id: string | number): Promise<T>;
}

// ============================================================================
// MOCK DATA CONFIG
// ============================================================================

export interface MockDataConfig {
  /** Global toggle for mock mode */
  enabled: boolean;

  /** Per-collection override (key: collection name, value: enabled) */
  collections?: Record<string, boolean>;

  /** Simulated network delay in ms (default: 100) */
  delay?: number;

  /** localStorage key prefix (default: 'mock_data_') */
  storagePrefix?: string;
}

export const DEFAULT_MOCK_CONFIG: MockDataConfig = {
  enabled: false,
  collections: {},
  delay: 100,
  storagePrefix: 'mock_data_',
};
