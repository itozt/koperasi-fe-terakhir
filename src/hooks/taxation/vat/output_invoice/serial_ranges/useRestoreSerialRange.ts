import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDetailResponse } from './types';

export const useRestoreSerialRange = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        `/tax/invoice-serial-range/restore/${id}`,
      );
      return data as SerialRangeDetailResponse;
    },
  });
};

export default useRestoreSerialRange;
