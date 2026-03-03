import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDetailResponse, SerialRangeInput } from './types';

export const useCreateSerialRange = () => {
  return useMutation({
    mutationFn: async (payload: SerialRangeInput) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/invoice-serial-range',
        payload,
      );
      return data as SerialRangeDetailResponse;
    },
  });
};

export default useCreateSerialRange;
