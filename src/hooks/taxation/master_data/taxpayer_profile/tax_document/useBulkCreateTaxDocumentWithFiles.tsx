import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocument, TaxDocumentBulkCreateItem } from './types';

/**
 * Bulk create with multipart files. Endpoint: /master/tax-document/bulk/upload
 * Payload: FormData with field 'records' (JSON array stripped of file objects) + multiple 'documents' file fields in row order.
 */
export const useBulkCreateTaxDocumentWithFiles = () => {
  return useMutation({
    mutationFn: async (rows: TaxDocumentBulkCreateItem[]) => {
      const form = new FormData();
      const records = rows.map(r => {
        const { file, file_url, ...rest } = r as TaxDocumentBulkCreateItem & {
          [k: string]: unknown;
        };
        const cleaned: Record<string, unknown> = {};
        Object.entries(rest).forEach(([key, value]) => {
          if (value === undefined || value === null) return;
          if (typeof value === 'string') {
            const trimmed = value.trim();
            if (trimmed === '') return;
            cleaned[key] = trimmed;
          } else {
            cleaned[key] = value;
          }
        });
        if (!file) {
          if (file_url && file_url.trim() !== '')
            cleaned.file_url = file_url.trim();
        }
        return cleaned;
      });
      form.append('records', JSON.stringify(records));
      rows.forEach(r => {
        if (r.file) form.append('documents', r.file);
      });
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-document/bulk/upload',
        form,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data.data as {
        successful: TaxDocument[];
        failed: { index: number; error: string }[];
        totalProcessed: number;
      };
    },
  });
};
