import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { PersonalTaxAllowance, PersonalTaxAllowanceForm } from './types';

export const useUpdatePersonalTaxAllowance = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<PersonalTaxAllowanceForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/personal-tax-allowance/${id}`,
        payload,
      );
      return data.data as PersonalTaxAllowance;
    },
  });
};
