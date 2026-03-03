import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { ValidationJobCreatePayload } from './types';

export const useCreateValidationJob = () => {
  return useMutation({
    mutationFn: async (payload: ValidationJobCreatePayload) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/input-tax-invoice/validate/async',
        payload,
      );
      return data.data;
    },
  });
};

export default useCreateValidationJob;
