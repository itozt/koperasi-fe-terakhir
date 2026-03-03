/**
 * Types for Tax Invoice Adjustments (Returns / Replacements) hooks
 */
export interface TaxInvoiceAdjustmentEntity {
  id: string;
  adjustment_id?: string | null;
  type: 'RETURN' | 'REPLACEMENT';
  original_invoice_id: string;
  reason?: string | null;
  payload?: unknown | null;
  xml_status?:
    | 'NOT_GENERATED'
    | 'VALID'
    | 'ERROR'
    | 'GENERATED'
    | 'POSTED'
    | null;
  xml_errors?: unknown | null;
  preview_payload?: string | null;
  tenant_id?: number;
  created_by?: string;
  created_date?: string;
  created_host?: string | null;
  updated_by?: string | null;
  updated_date?: string | null;
  updated_host?: string | null;
  is_deleted?: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
  deleted_host?: string | null;
}

export interface TaxInvoiceAdjustmentInputForm {
  type: 'RETURN' | 'REPLACEMENT';
  original_invoice_id: string;
  reason?: string | null;
  payload?: unknown | null;
}

export interface BaseServiceResponse<T> {
  isSuccess: boolean;
  message: string;
  status: number;
  data: T;
}
export type TaxInvoiceAdjustmentListPayload = {
  items: TaxInvoiceAdjustmentEntity[];
  total?: number;
  page?: number;
  limit?: number;
};

export type TaxInvoiceAdjustmentListResponse =
  BaseServiceResponse<TaxInvoiceAdjustmentListPayload>;
export type TaxInvoiceAdjustmentDetailResponse =
  BaseServiceResponse<TaxInvoiceAdjustmentEntity>;

export default TaxInvoiceAdjustmentEntity;
