import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useBankAccountForDropdown = (enabled = true) => {
  return useQuery({
    queryKey: ['listBankAccountForDropdown'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceCashBank.get(
        'bankAccount/dropdown',
      );
      return data.data;
    },
    enabled: enabled,
  });
};
