import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxSetting, TaxSettingForm } from './taxSettingTypes';

export const useUpdateTaxSetting = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxSettingForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-setting/${id}`,
        payload,
      );
      return data.data as TaxSetting;
    },
  });
};
