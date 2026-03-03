import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocument, TaxDocumentBulkCreateItem } from './types';

export const useBulkCreateTaxDocument = () => {
  return useMutation({
    mutationFn: async (payload: TaxDocumentBulkCreateItem[]) => {
      // Build a cleaned array where empty string / null / undefined fields are removed
      const cleaned = payload.map(item => {
        const out: Record<string, unknown> = {};
        Object.entries(item).forEach(([key, value]) => {
          if (key === 'file') return; // never send file in JSON bulk
          if (value === undefined || value === null) return;
          if (typeof value === 'string') {
            const trimmed = value.trim();
            if (trimmed === '') return; // skip empty strings
            out[key] = trimmed;
          } else {
            out[key] = value;
          }
        });
        return out;
      });
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-document/bulk',
        cleaned,
      );
      return data.data as TaxDocument[];
    },
  });
};
