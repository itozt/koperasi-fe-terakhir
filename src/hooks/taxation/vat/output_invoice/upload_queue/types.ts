export type UploadQueueStatus =
  | 'PENDING'
  | 'VALIDATING'
  | 'READY'
  | 'FAILED'
  | 'CANCELLED'
  | 'ENQUEUED';

export interface UploadQueueItemDTO {
  id: string;
  file_name: string;
  status: UploadQueueStatus;
  created_at: string;
  updated_at: string;
  invoice_count: number;
  error_summary: string[];
  notes?: string | null;
  preview_payload: string; // XML payload as string
}

export interface UploadQueueListResponse {
  items: UploadQueueItemDTO[];
  total?: number;
}

export type BulkCreatePayload = Record<string, unknown>;

export interface ValidateResultItem {
  id: string;
  valid: boolean;
  found?: boolean;
}

export interface ValidateBulkResponse {
  results: ValidateResultItem[];
}

export interface EnqueueResponse {
  success: boolean;
  enqueued?: number;
}
