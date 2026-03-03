import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxSetting } from './taxSettingTypes';

export const useGetTaxSetting = (
  id: string | undefined,
  params: { includeRelations?: boolean; includeDeleted?: boolean } = {
    includeRelations: true,
    includeDeleted: false,
  },
) => {
  return useQuery({
    queryKey: ['TaxSettingById', id, params],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/tax-setting/${id}`,
        { params },
      );
      return data.data as TaxSetting;
    },
  });
};
