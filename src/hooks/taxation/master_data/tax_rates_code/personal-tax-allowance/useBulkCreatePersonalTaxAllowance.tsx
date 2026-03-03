import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { PersonalTaxAllowance, PersonalTaxAllowanceForm } from './types';

export const useBulkCreatePersonalTaxAllowance = () => {
  return useMutation({
    mutationFn: async (payload: PersonalTaxAllowanceForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/personal-tax-allowance/bulk',
        payload,
      );
      return data.data as PersonalTaxAllowance[];
    },
  });
};
