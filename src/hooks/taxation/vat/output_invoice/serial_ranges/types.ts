/**
 * Types aligned with backend SerialRange (DTO/Model/Migration)
 */

// ===== Entity & DTO =====
export type SerialRangeStatus = 'AVAILABLE' | 'PARTIALLY_USED' | 'EXHAUSTED';

export interface SerialRangeInput {
  request_id: string;
  prefix?: string | null;
  start_serial: string;
  end_serial: string;
  count: number;
  status: SerialRangeStatus;
  // Optional effective period (YYYY-MM-DD) - nullable to represent open-ended
  effective_from?: string | null;
  effective_to?: string | null;
  notes?: string | null;
}

export interface SerialRange extends SerialRangeInput {
  id: string;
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

// Row type for tables
export type SerialRangeRow = SerialRange & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTOs =====
export interface SerialRangeDropdownItem {
  id: string;
  request_id: string;
  display: string;
  start_serial: string;
  end_serial: string;
  count: number;
  status: SerialRangeStatus;
}

export interface SerialRangeDropdownDetailedResponseData {
  detail: SerialRange | null;
  items: SerialRangeDropdownItem[];
}

export interface SerialRequestIdsDropdownItem {
  request_id: string;
  count: number;
  request?: Record<string, unknown>; // optional shape provided by backend
}

// ===== Bulk Operation DTOs =====
export interface BulkCreateSerialRangeResult {
  successful: { index: number; id: string }[];
  failed: { index: number; error: string }[];
  totalProcessed: number;
}

export interface BulkIdsResult {
  successful: string[];
  errors: { id: string; error: string }[];
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type SerialRangeSearchResponse = BaseServiceResponse<{
  data: SerialRange[];
  total: number;
}>;
export type SerialRangeListResponse = BaseServiceResponse<SerialRange[]>;
export type SerialRangeDetailResponse = BaseServiceResponse<SerialRange>;
export type SerialRangeDropdownResponse = BaseServiceResponse<
  SerialRangeDropdownItem[]
>;
export type SerialRangeDropdownDetailedResponse =
  BaseServiceResponse<SerialRangeDropdownDetailedResponseData>;
export type SerialRequestIdsDropdownResponse = BaseServiceResponse<
  SerialRequestIdsDropdownItem[]
>;
export type BulkCreateSerialRangeResponse =
  BaseServiceResponse<BulkCreateSerialRangeResult>;
export type BulkIdsResponse = BaseServiceResponse<BulkIdsResult>;
export type ExportCsvResponse = BaseServiceResponse<string>;
export type ImportCsvResponse = BaseServiceResponse<{
  successful: SerialRange[];
  failed: { row: Record<string, unknown>; error: string }[];
  totalRows: number;
}>;

// ===== Common payloads =====
export interface BulkIdsPayload {
  ids: string[];
}

// ===== Backward compatibility aliases (old InvoiceSerialRange* naming) =====
export type InvoiceSerialRange = SerialRange;
export type InvoiceSerialRangeForm = SerialRangeInput;
export type InvoiceSerialRangeRow = SerialRangeRow;
export type InvoiceSerialRangeDropdownItem = SerialRangeDropdownItem;
export type InvoiceSerialRangeListResponse = SerialRangeSearchResponse;
export type InvoiceSerialRangeDetailResponse = SerialRangeDetailResponse;
export type BulkCreateInvoiceSerialRangeResult = BulkCreateSerialRangeResult;
