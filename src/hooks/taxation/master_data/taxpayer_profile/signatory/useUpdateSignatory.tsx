import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, SignatoryInput, SignatoryRow } from './types';

export const useUpdateSignatory = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<SignatoryInput>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put<
        BaseApiResponse<SignatoryRow>
      >(`/master/signatory/${id}`, payload);
      return data.data as SignatoryRow;
    },
  });
};
