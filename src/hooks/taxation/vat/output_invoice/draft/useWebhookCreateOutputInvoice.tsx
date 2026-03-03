import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

// Manual testing hook for AR webhook endpoint.
export interface WebhookDraftPayload {
  defaults?: Partial<{
    taxpayer_id: string;
    branch_id: string | null;
    upload_status: string;
    tax_period_id: string;
    currency_code: string;
    vat_rate_percent: number;
  }>;
  data: unknown | unknown[]; // invoice-like object(s)
}

export interface WebhookDraftResultItem {
  ref: string;
  action: 'created' | 'updated' | 'skipped';
  id?: string;
}

export interface WebhookDraftResponseBody {
  created: number;
  updated: number;
  skipped: number;
  failed: { ref: string; error: string }[];
  processed: number;
  results: WebhookDraftResultItem[];
}

export interface WebhookDraftResponse {
  isSuccess: boolean;
  message: string;
  status: number;
  data: WebhookDraftResponseBody;
}

export const useWebhookCreateOutputInvoice = () => {
  return useMutation<WebhookDraftResponse, unknown, WebhookDraftPayload>({
    mutationFn: async (payload: WebhookDraftPayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/output-tax-invoice/sync/sales/webhook',
        payload,
      );
      return data as WebhookDraftResponse;
    },
  });
};
