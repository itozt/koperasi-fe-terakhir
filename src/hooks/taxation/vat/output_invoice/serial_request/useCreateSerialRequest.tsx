import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  SerialRequest,
  SerialRequestDetailResponse,
  SerialRequestForm,
} from './types';

export const useCreateSerialRequest = () => {
  return useMutation({
    mutationFn: async (payload: SerialRequestForm) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request',
        payload,
      );
      const res = data as SerialRequestDetailResponse;
      return res.data as SerialRequest;
    },
  });
};
