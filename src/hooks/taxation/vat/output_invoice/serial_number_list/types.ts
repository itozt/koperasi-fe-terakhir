/**
 * Types for Invoice Serial Number (frontend aligned with backend InvoiceSerialNumberResultDTO)
 */

// Status id is a UUID referencing `lookup_values` in backend; keep as string
export type SerialNumberStatus = string;

// ===== Entity & DTO =====
export interface InvoiceSerialNumberEntity {
  id: string;
  range_id: string;
  serial_number: string;
  // Backend uses string code for status
  // status may be a string code or relation object when includeRelation=true
  status: string | { id: string; code?: string; value?: string } | null;
  // Dates on backend are Date; accept ISO string or Date or null on frontend
  reserved_at?: string | Date | null;
  used_at?: string | Date | null;
  invoice_id?: string | null;
  notes?: string | null;
  // Relations when includeRelation=true (minimal DTO shapes)
  range?: { id: string; start_serial?: string; end_serial?: string } | null;
  // removed duplicate status relation (merged into `status`)
  invoice?: { id: string; invoice_number?: string } | null;
  // Audit (BaseEntityAttributes from backend)
  tenant_id?: number;
  created_by?: string;
  created_date?: string | Date | null;
  created_host?: string;
  updated_by?: string | null;
  updated_date?: string | Date | null;
  updated_host?: string | null;
  is_deleted?: boolean;
  deleted_by?: string | null;
  deleted_date?: string | Date | null;
  deleted_host?: string | null;
}

export interface InvoiceSerialNumberForm {
  range_id: string;
  serial_number: string;
  // status is a string code like 'AVAILABLE' | 'RESERVED' | 'USED' | 'VOID'
  status: string;
  // InputDTO allows string or Date for date fields
  reserved_at?: string | Date | null;
  used_at?: string | Date | null;
  invoice_id?: string | null;
  notes?: string | null;
}

export interface InvoiceSerialNumberEditForm extends Partial<InvoiceSerialNumberForm> {
  id: string;
}

export type InvoiceSerialNumberRow = InvoiceSerialNumberEntity & {
  [key: string]: string | boolean | number | Date | undefined | null;
};

// ===== Dropdown DTO =====
export interface InvoiceSerialNumberDropdownItem {
  id: string;
  serial_number: string;
  // status code string (e.g. 'AVAILABLE')
  status?: string;
  range_id: string;
  invoice_id?: string | null;
}

export interface InvoiceSerialNumberDropdownResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: InvoiceSerialNumberDropdownItem[];
}

// ===== Bulk Operation DTO =====
export interface BulkCreateInvoiceSerialNumberResult {
  successful: { index: number; id: string }[];
  failed: { index: number; error: string }[];
  totalProcessed: number;
}

// ===== Response Wrappers =====
export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}

export type InvoiceSerialNumberListResponse = BaseServiceResponse<{
  data: InvoiceSerialNumberEntity[];
  total: number;
}>;
export type InvoiceSerialNumberDetailResponse =
  BaseServiceResponse<InvoiceSerialNumberEntity>;
