import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, SignatoryInput, SignatoryRow } from './types';

export const useAssignSignatory = () => {
  return useMutation({
    mutationFn: async (payload: SignatoryInput) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post<
        BaseApiResponse<SignatoryRow>
      >('/master/signatory', payload);
      return data.data as SignatoryRow;
    },
  });
};
