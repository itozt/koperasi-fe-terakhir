import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface AllowanceTransactionCreate {
  code: string;
  salary_slip_pkid: number;
  allowance_pkid: number;
  employee_pkid: number;
  calculation_date: Date;
  period_start: Date;
  period_end: Date;
  base_amount: number;
  actual_amount: number;
  tax_amount: number;
  bpjs_amount: number;
  status: string;
  journal_status: string;
  include_in_calc?: boolean;
  source_type?: 'AUTO' | 'MANUAL';
  allowance_name_snapshot?: string;
}

export const useCreateAllowanceTransaction = () => {
  return useMutation({
    mutationKey: ['createAllowanceTransaction'],
    mutationFn: async (data: AllowanceTransactionCreate) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'allowance_transaction',
        data,
      );
      return response.data;
    },
  });
};
