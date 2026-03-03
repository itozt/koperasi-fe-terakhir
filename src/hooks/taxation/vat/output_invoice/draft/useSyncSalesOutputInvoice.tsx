import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

// Payload for batch sync (pull) from AR services
export interface SyncSalesPayload {
  types: 'invoice' | 'dp' | 'both';
  changedSince?: string; // ISO timestamp
  limit?: number;
  dryRun?: boolean;
  defaults?: Partial<{
    taxpayer_id: string;
    branch_id: string | null;
    upload_status: string;
    tax_period_id: string;
    currency_code: string;
    vat_rate_percent: number;
  }>;
}

export interface SyncSalesResultItem {
  ref: string;
  action: 'created' | 'updated' | 'skipped';
  id?: string;
}

export interface SyncSalesResponseBody {
  created: number;
  updated: number;
  skipped: number;
  failed: { ref: string; error: string }[];
  processed: number;
  dryRun: boolean;
  types: 'invoice' | 'dp' | 'both';
  since?: string;
  results?: SyncSalesResultItem[];
}

export interface SyncSalesResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: SyncSalesResponseBody;
}

export const useSyncSalesOutputInvoice = () => {
  return useMutation<SyncSalesResponse, unknown, SyncSalesPayload>({
    mutationFn: async (payload: SyncSalesPayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/sync/sales',
        payload,
      );
      return data as SyncSalesResponse;
    },
  });
};
