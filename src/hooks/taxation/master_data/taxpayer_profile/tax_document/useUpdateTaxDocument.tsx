import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocument, TaxDocumentForm } from './types';

export const useUpdateTaxDocument = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxDocumentForm> & { file?: File | null };
    }) => {
      const formData = new FormData();
      if (payload.file) formData.append('document', payload.file);
      Object.entries(payload).forEach(([key, value]) => {
        if (key === 'file') return;
        if (value === undefined || value === null) return;
        formData.append(key, String(value));
      });

      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-document/${id}`,
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data.data as TaxDocument;
    },
  });
};
