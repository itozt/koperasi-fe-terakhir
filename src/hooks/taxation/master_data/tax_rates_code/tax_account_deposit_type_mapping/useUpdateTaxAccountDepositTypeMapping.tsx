import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  TaxAccountDepositTypeMapping,
  TaxAccountDepositTypeMappingForm,
} from './types';

export const useUpdateTaxAccountDepositTypeMapping = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<TaxAccountDepositTypeMappingForm>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `/master/tax-account-deposit-type-mapping/${id}`,
        payload,
      );
      return data.data as TaxAccountDepositTypeMapping;
    },
  });
};
