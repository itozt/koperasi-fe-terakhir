import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocument, TaxDocumentForm } from './types';

export const useCreateTaxDocument = () => {
  return useMutation({
    mutationFn: async (payload: TaxDocumentForm & { file?: File | null }) => {
      const formData = new FormData();
      // append file if provided; backend expects field name 'document'
      if (payload.file) formData.append('document', payload.file);
      // append scalar fields
      Object.entries(payload).forEach(([key, value]) => {
        if (key === 'file') return;
        if (value === undefined || value === null) return;
        if (typeof value === 'string' && value.trim() === '') return; // skip empty strings
        formData.append(key, String(value));
      });

      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-document',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data.data as TaxDocument;
    },
  });
};
