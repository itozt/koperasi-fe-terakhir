export type UploadJobStatus =
  | 'ENQUEUED'
  | 'PROCESSING'
  | 'PARTIAL_SUCCESS'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED';

export interface UploadJobItemDTO {
  id: string;
  upload_job_id: string;
  queue_item_id?: string | null;
  invoice_id?: string | null;
  serial?: string | null;
  status?: string | null;
  error_code?: string | null;
  error_message?: string | null;
  [k: string]: unknown;
}

export interface UploadJobDTO {
  id: string;
  batch_id?: string | null;
  correlation_id?: string | null;
  status?: UploadJobStatus;
  counts?: {
    total: number;
    success: number;
    failed: number;
    pending: number;
  } | null;
  started_at?: string | null;
  finished_at?: string | null;
  retry_count?: number | null;
  uploaded_by?: string | null;
  request_payload?: Record<string, unknown> | string | null;
  response_payload?: Record<string, unknown> | string | null;
  items?: UploadJobItemDTO[];
  [k: string]: unknown;
}

export interface UploadJobListResponse {
  items: UploadJobDTO[];
  total?: number;
}

export interface RetryResponse {
  queued?: number;
  success?: boolean;
}

export interface CancelResponse {
  cancelled?: number;
  success?: boolean;
}
