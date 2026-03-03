import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxDocument } from './types';

export const useGetAllTaxDocument = (
  params: {
    includeDeleted?: boolean;
    includeRelation?: boolean;
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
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
    queryKey: ['listTaxDocuments', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-document/all',
        {},
        { params: queryParams },
      );
      // Support two possible shapes:
      // 1) { data: TaxDocument[] }
      // 2) { data: { data: TaxDocument[]; total: number } }
      let rows: TaxDocument[] = [];
      let total: number | undefined = undefined;
      if (Array.isArray(data?.data)) {
        rows = data.data as TaxDocument[];
        total = rows.length;
      } else if (Array.isArray(data?.data?.data)) {
        rows = data.data.data as TaxDocument[];
        total =
          typeof data.data.total === 'number' ? data.data.total : rows.length;
      }
      return { rows, count: rows.length, total };
    },
  });
};
