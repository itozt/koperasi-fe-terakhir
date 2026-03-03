import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface TaxPeriodDropdownItem {
  id: string;
  period_start?: string;
  period_end?: string;
  label?: string; // convenience
}
export const useGetDropdownTaxPeriod = (params?: { taxpayerId?: string }) => {
  return useQuery({
    queryKey: ['dropdownTaxPeriod', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-period/dropdown',
        { params: params?.taxpayerId ? { taxpayerId: params.taxpayerId } : {} },
      );
      const list = (data?.data || []) as TaxPeriodDropdownItem[];
      return list.map(p => ({
        ...p,
        label:
          p.label ||
          (p.period_start && p.period_end
            ? `${p.period_start} - ${p.period_end}`
            : p.id),
      }));
    },
  });
};
