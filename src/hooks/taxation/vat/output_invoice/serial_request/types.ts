/**
 * Types for Serial Request (frontend aligned with backend SerialRequest DTO/Model)
 */

// ===== Enums / Unions =====
export type SerialRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export type SerialRequestStrategy = 'AUTO_GENERATE' | 'EXTERNAL_SYNC';

// ===== History =====
export interface StatusHistoryEntry {
  status?: SerialRequestStatus | string;
  at?: string; // ISO datetime
  by?: string;
  note?: string;
  [key: string]: unknown;
}

// ===== Entity & DTO (Result) =====
export interface SerialRequest {
  id: string;
  request_code: string;
  request_date: string; // YYYY-MM-DD
  year: number;

  quantity_requested: number;
  quantity_approved?: number | null;

  strategy: SerialRequestStrategy;
  prefix?: string | null;

  status: SerialRequestStatus;
  notes?: string | null;

  status_history?: StatusHistoryEntry[] | null;

  // Audit
  tenant_id?: number;
  created_by?: string;
  created_date?: string;
  created_host?: string;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

// ===== Forms (Input DTO) =====
export interface SerialRequestForm {
  // Leave blank string to auto-generate on backend if desired
  request_code: string;
  request_date: string; // YYYY-MM-DD
  year: number;

  quantity_requested: number;
  quantity_approved?: number | null;

  strategy: SerialRequestStrategy;
  prefix?: string | null;

  status: SerialRequestStatus;
  notes?: string | null;

  status_history?: StatusHistoryEntry[] | null;
}

export interface SerialRequestEditForm extends Partial<SerialRequestForm> {
  id: string;
}

export type SerialRequestRow = SerialRequest & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Bulk Operation DTO =====
export interface BulkCreateSerialRequestResult {
  successful: { index: number; id: string }[];
  failed: { index: number; error: string }[];
  totalProcessed: number;
}

export interface MassUpdateDraftResult {
  successful: { id: string }[];
  failed: { id: string; error: string }[];
  totalProcessed: number;
}

export interface BulkSubmitSerialRequestResult {
  successful: { id: string }[];
  failed: { id: string; error: string }[];
  totalProcessed: number;
}

export interface BulkIdsResult {
  successful: string[];
  errors: { id: string; error: string }[];
}

export type SerialRequestApproveResult =
  | SerialRequest
  | (SerialRequest & { generation?: unknown });

export interface GenerateRangesResult {
  successful: { index: number; id: string }[];
  failed: { index: number; error: string }[];
  totalProcessed: number;
  totalRequested: number;
  chunkSize: number;
}

export interface ImportSerialRequestsResult {
  successful: SerialRequest[];
  failed: { row: unknown; error: string }[];
  totalRows: number;
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type SerialRequestListResponse = BaseServiceResponse<{
  data: SerialRequest[];
  total: number;
}>;
export type SerialRequestDetailResponse = BaseServiceResponse<SerialRequest>;
