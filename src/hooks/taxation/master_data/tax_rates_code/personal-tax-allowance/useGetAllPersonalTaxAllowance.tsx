import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  PersonalTaxAllowance,
  PersonalTaxAllowanceListResponse,
} from './types';

export const useGetAllPersonalTaxAllowance = (
  params: {
    page?: number;
    pageSize?: number;
    includeDeleted?: boolean;
    includeRelation?: boolean;
    [key: string]: string | number | boolean | undefined;
  } = {
    includeDeleted: false,
    includeRelation: true,
  },
) => {
  const queryParams = {
    ...params,
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
  };

  return useQuery({
    queryKey: ['listPersonalTaxAllowances', queryParams],
    queryFn: async () => {
      const { data } =
        await AxiosService.AxiosServiceTaxation.get<PersonalTaxAllowanceListResponse>(
          '/master/personal-tax-allowance',
          {
            params: queryParams,
          },
        );
      const rows = Array.isArray(data.data?.data) ? data.data.data : [];
      return rows as PersonalTaxAllowance[];
    },
  });
};
