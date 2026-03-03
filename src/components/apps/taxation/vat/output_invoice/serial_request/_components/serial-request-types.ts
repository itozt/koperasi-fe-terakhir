'use client';

export type SerialRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export interface SerialRangeEntity {
  id: string;
  request_id: string;
  start_serial: string;
  end_serial: string;
  count: number;
  status: 'AVAILABLE' | 'PARTIALLY_USED' | 'EXHAUSTED';
  created_date: string;
}

export interface SerialRequestEntity {
  id: string;
  request_code: string;
  request_date: string; // ISO date (YYYY-MM-DD)
  year: number; // YYYY
  quantity_requested: number;
  quantity_approved?: number | null;
  strategy: 'AUTO_GENERATE' | 'EXTERNAL_SYNC';
  notes?: string | null;

  status: SerialRequestStatus;

  ranges?: { data: SerialRangeEntity[] } | null;
  status_history?: {
    data: Array<{
      from?: SerialRequestStatus | null;
      to: SerialRequestStatus;
      by?: string | null;
      at: string;
      reason?: string | null;
    }>;
  } | null;

  created_by?: string | null;
  created_date: string;
  updated_by?: string | null;
  updated_date?: string | null;

  is_deleted: boolean;
  deleted_by?: string | null;
  deleted_date?: string | null;
}

export interface CreateSerialRequestForm {
  request_date: string; // YYYY-MM-DD
  year: number;
  quantity_requested: number;
  strategy: 'AUTO_GENERATE' | 'EXTERNAL_SYNC';
  notes?: string | null;
}

export interface SubmitSerialRequestForm {
  id: string;
}

export interface ApproveSerialRequestForm {
  id: string;
  quantity_approved: number;
  generate_now?: boolean;
  chunk_size?: number | null;
  effective_from?: string | null;
  effective_to?: string | null;
}

export interface RejectSerialRequestForm {
  id: string;
  reason: string;
}

export interface CancelSerialRequestForm {
  id: string;
  reason?: string | null;
}

export interface GenerateSerialsForm {
  id: string;
  chunk_size?: number | null;
  effective_from?: string | null;
  effective_to?: string | null;
}

export interface MassUpdateDraftPayload {
  id: string;
  year: number;
  quantity_requested: number;
  strategy: 'AUTO_GENERATE' | 'EXTERNAL_SYNC';
  notes?: string | null;
}

export interface TotalsSummary {
  count: number;
  reqQty: number;
  apprQty: number;
  draft: number;
  submitted: number;
  approved: number;
  rejected: number;
  cancelled: number;
}
