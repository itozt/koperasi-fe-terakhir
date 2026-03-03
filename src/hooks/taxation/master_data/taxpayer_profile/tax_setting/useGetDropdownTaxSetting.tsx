import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxSettingDropdownResponse } from './taxSettingTypes';

export const useGetDropdownTaxSetting = (params?: {
  includeDeleted?: boolean;
  includeRelations?: boolean;
  keyword?: string;
  limit?: number;
}) => {
  return useQuery({
    queryKey: ['dropdownTaxSetting', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-setting/dropdown',
        { params },
      );
      return data as TaxSettingDropdownResponse;
    },
  });
};
