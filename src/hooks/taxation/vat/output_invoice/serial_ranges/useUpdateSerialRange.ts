import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { SerialRangeDetailResponse, SerialRangeInput } from './types';

export const useUpdateSerialRange = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<SerialRangeInput>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/tax/invoice-serial-range/${id}`,
        payload,
      );
      return data as SerialRangeDetailResponse;
    },
  });
};

export default useUpdateSerialRange;
