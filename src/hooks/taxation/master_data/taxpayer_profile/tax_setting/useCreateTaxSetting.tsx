import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { TaxSetting, TaxSettingForm } from './taxSettingTypes';

export const useCreateTaxSetting = () => {
  return useMutation({
    mutationFn: async (payload: TaxSettingForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-setting',
        payload,
      );
      return data.data as TaxSetting;
    },
  });
};
