import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  SerialRequest,
  SerialRequestDetailResponse,
  SerialRequestForm,
} from './types';

export const useUpdateSerialRequest = (id: string) => {
  return useMutation({
    mutationFn: async (payload: Partial<SerialRequestForm>) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/tax/serial-request/${id}`,
        payload,
      );
      const res = data as SerialRequestDetailResponse;
      return res.data as SerialRequest;
    },
  });
};
