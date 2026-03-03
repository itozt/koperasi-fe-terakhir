import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, SignatoryRow } from './types';

export const useGetAllSignatory = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean;
  taxpayer_id?: string;
  global_signatory_id?: string;
  tax_id?: string;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params?.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
  };

  return useQuery({
    queryKey: ['listSignatoryMappings', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get<
        BaseApiResponse<SignatoryRow[]>
      >('/master/signatory', {
        params: queryParams,
      });
      return (data.data || []) as SignatoryRow[];
    },
  });
};
