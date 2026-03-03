import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type {
  TaxAccountDepositTypeMapping,
  TaxAccountDepositTypeMappingForm,
} from './types';

export const useBulkCreateTaxAccountDepositTypeMapping = () => {
  return useMutation({
    mutationFn: async (payload: TaxAccountDepositTypeMappingForm[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        '/master/tax-account-deposit-type-mapping/bulk',
        payload,
      );
      return data.data as TaxAccountDepositTypeMapping[];
    },
  });
};
