import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocument } from './types';

export const useGetTaxDocument = (
  id: string | undefined,
  params: { includeRelation?: boolean; includeDeleted?: boolean } = {
    includeRelation: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxDocumentById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-document/${id}`,
        { params },
      );
      return data.data as TaxDocument;
    },
  });
};
