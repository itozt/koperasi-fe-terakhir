import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { GenerateRangesResult } from './types';

export type GenerateRangesPayload = {
  id: string;
  chunk_size?: number;
  effective_from?: string | null;
  effective_to?: string | null;
};

export const useGenerateRangesSerialRequest = () =>
  useMutation({
    mutationFn: async (payload: GenerateRangesPayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/tax/serial-request/generate',
        payload,
      );
      return data.data as GenerateRangesResult;
    },
  });
