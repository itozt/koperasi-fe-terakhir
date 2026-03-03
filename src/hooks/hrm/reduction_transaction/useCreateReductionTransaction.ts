import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface ReductionTransactionCreate {
  code: string;
  salary_slip_pkid: number;
  reduction_pkid: number;
  employee_pkid: number;
  period_start: Date;
  period_end: Date;
  base_amount: number;
  actual_amount: number;
  status: string;
  journal_status: string;
  include_in_calc?: boolean;
}

export const useCreateReductionTransaction = () => {
  return useMutation({
    mutationKey: ['createReductionTransaction'],
    mutationFn: async (data: ReductionTransactionCreate) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'reduction_transaction',
        data,
      );
      return response.data;
    },
  });
};
