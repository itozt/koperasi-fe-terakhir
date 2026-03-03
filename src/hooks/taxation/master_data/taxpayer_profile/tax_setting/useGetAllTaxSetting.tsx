import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxSetting } from './taxSettingTypes';

export const useGetAllTaxSetting = (
  params: {
    includeDeleted?: boolean;
    includeRelations?: boolean;
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
    [key: string]: string | number | boolean | undefined;
  } = {
    includeDeleted: false,
    includeRelations: true,
  },
) => {
  const queryParams = {
    ...params,
    ...(params.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params.includeRelations !== undefined && {
      includeRelations: String(params.includeRelations),
    }),
  };

  return useQuery({
    queryKey: ['listTaxSettings', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-setting/all',
        {},
        { params: queryParams },
      );
      const rows = Array.isArray(data.data) ? (data.data as TaxSetting[]) : [];
      return { rows, count: rows.length };
    },
  });
};
