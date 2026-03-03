import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDetailResponse } from './types';

export const useHardDeleteSerialRange = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `/tax/invoice-serial-range/hard/${id}`,
      );
      return data as SerialRangeDetailResponse;
    },
  });
};

export default useHardDeleteSerialRange;
